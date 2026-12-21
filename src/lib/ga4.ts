import "server-only";
import { importPKCS8, SignJWT } from "jose";
import { cacheLife } from "next/cache";

/**
 * Google Analytics 4 Data API client for the admin "Visitors" dashboard.
 *
 * Auth: a Google Cloud service account (GA_CLIENT_EMAIL + GA_PRIVATE_KEY) that has
 * been added as a "Viewer" on the GA4 property (GA_PROPERTY_ID, the numeric id).
 * Tokens are signed locally with `jose`, so no Google SDK is needed.
 */

const SCOPE = "https://www.googleapis.com/auth/analytics.readonly";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const API = "https://analyticsdata.googleapis.com/v1beta";

function config() {
  const propertyId = process.env.GA_PROPERTY_ID?.trim().replace(/^properties\//, "") ?? "";
  const clientEmail = process.env.GA_CLIENT_EMAIL?.trim() ?? "";
  // Hosting dashboards usually store the key on one line with literal "\n".
  const privateKey = (process.env.GA_PRIVATE_KEY ?? "").replace(/\\n/g, "\n").replace(/^"|"$/g, "").trim();
  return { propertyId, clientEmail, privateKey };
}

export function isGaConfigured() {
  const c = config();
  return Boolean(/^\d+$/.test(c.propertyId) && c.clientEmail && c.privateKey.includes("PRIVATE KEY"));
}

export function gaConsoleUrl() {
  const { propertyId } = config();
  return propertyId ? `https://analytics.google.com/analytics/web/#/p${propertyId}/reports/intelligenthome` : "https://analytics.google.com/";
}

let token: { value: string; expires: number } | null = null;

async function accessToken() {
  if (token && token.expires > Date.now() + 60_000) return token.value;
  const { clientEmail, privateKey } = config();
  const key = await importPKCS8(privateKey, "RS256");
  const assertion = await new SignJWT({ scope: SCOPE })
    .setProtectedHeader({ alg: "RS256", typ: "JWT" })
    .setIssuer(clientEmail)
    .setAudience(TOKEN_URL)
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(key);

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
  });
  const data = (await res.json()) as { access_token?: string; expires_in?: number; error_description?: string };
  if (!res.ok || !data.access_token) throw new Error(`Google sign-in failed: ${data.error_description ?? res.status}`);
  token = { value: data.access_token, expires: Date.now() + (data.expires_in ?? 3600) * 1000 };
  return token.value;
}

async function call<T>(method: string, body: unknown): Promise<T> {
  const { propertyId } = config();
  const res = await fetch(`${API}/properties/${propertyId}:${method}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${await accessToken()}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error((data as { error?: { message?: string } }).error?.message ?? `GA4 API error ${res.status}`);
  return data as T;
}

// ─── Report shapes ──────────────────────────────────────────────────────────

type GaRow = { dimensionValues?: { value: string }[]; metricValues?: { value: string }[] };
type GaReport = { rows?: GaRow[]; totals?: GaRow[] };

export type Row = { label: string; value: number; sessions?: number };

export type VisitorReport = {
  days: number;
  totals: {
    activeUsers: number;
    newUsers: number;
    sessions: number;
    pageViews: number;
    avgSessionSeconds: number;
    engagementRate: number;
  };
  daily: { date: string; users: number; sessions: number }[];
  bdCities: Row[];
  bdDivisions: Row[];
  countries: Row[];
  ages: Row[];
  genders: Row[];
  devices: Row[];
  sources: Row[];
  events: Row[];
  pages: Row[];
};

export type RealtimeReport = { activeUsers: number; locations: Row[]; pages: Row[]; devices: Row[] };

export type GaResult<T> = { ok: true; data: T } | { ok: false; reason: "not-configured" | "error"; message?: string };

const num = (v?: { value: string }) => Number(v?.value ?? 0) || 0;
const BD = { filter: { fieldName: "countryId", stringFilter: { value: "BD" } } };

function rows(report: GaReport | undefined, withSessions = false): Row[] {
  return (report?.rows ?? []).map((r) => ({
    label: r.dimensionValues?.map((d) => d.value).join(" · ") || "(not set)",
    value: num(r.metricValues?.[0]),
    ...(withSessions ? { sessions: num(r.metricValues?.[1]) } : {}),
  }));
}

const AGE_ORDER = ["18-24", "25-34", "35-44", "45-54", "55-64", "65+", "unknown"];

/** Visitor overview for the last `days` days (cached 5 minutes to stay well inside GA quotas). */
export async function getVisitorReport(days: number): Promise<GaResult<VisitorReport>> {
  "use cache";
  if (!isGaConfigured()) {
    cacheLife("seconds");
    return { ok: false, reason: "not-configured" };
  }

  const dateRanges = [{ startDate: `${days - 1}daysAgo`, endDate: "today" }];
  const users = [{ name: "activeUsers" }];
  const usersSessions = [{ name: "activeUsers" }, { name: "sessions" }];
  const byValue = (metric = "activeUsers") => [{ metric: { metricName: metric }, desc: true }];

  try {
    const [first, second] = await Promise.all([
      call<{ reports: GaReport[] }>("batchRunReports", {
        requests: [
          {
            dateRanges,
            metrics: [
              { name: "activeUsers" },
              { name: "newUsers" },
              { name: "sessions" },
              { name: "screenPageViews" },
              { name: "averageSessionDuration" },
              { name: "engagementRate" },
            ],
          },
          { dateRanges, dimensions: [{ name: "date" }], metrics: usersSessions, orderBys: [{ dimension: { dimensionName: "date" } }] },
          { dateRanges, dimensions: [{ name: "city" }], metrics: usersSessions, dimensionFilter: BD, orderBys: byValue(), limit: 20 },
          { dateRanges, dimensions: [{ name: "region" }], metrics: usersSessions, dimensionFilter: BD, orderBys: byValue(), limit: 10 },
          { dateRanges, dimensions: [{ name: "country" }], metrics: usersSessions, orderBys: byValue(), limit: 10 },
        ],
      }),
      call<{ reports: GaReport[] }>("batchRunReports", {
        requests: [
          { dateRanges, dimensions: [{ name: "userAgeBracket" }], metrics: users, limit: 10 },
          { dateRanges, dimensions: [{ name: "userGender" }], metrics: users, orderBys: byValue(), limit: 5 },
          { dateRanges, dimensions: [{ name: "deviceCategory" }], metrics: users, orderBys: byValue(), limit: 5 },
          { dateRanges, dimensions: [{ name: "sessionSourceMedium" }], metrics: [{ name: "sessions" }, { name: "activeUsers" }], orderBys: byValue("sessions"), limit: 10 },
          { dateRanges, dimensions: [{ name: "eventName" }], metrics: [{ name: "eventCount" }], orderBys: byValue("eventCount"), limit: 12 },
        ],
      }),
    ]);
    const pages = await call<GaReport>("runReport", {
      dateRanges,
      dimensions: [{ name: "pagePath" }],
      metrics: [{ name: "screenPageViews" }],
      orderBys: byValue("screenPageViews"),
      limit: 10,
    });

    const [t, daily, cities, regions, countries] = first.reports;
    const [ages, genders, devices, sources, events] = second.reports;
    const total = t?.rows?.[0]?.metricValues ?? [];
    cacheLife({ stale: 60, revalidate: 300, expire: 3600 });

    return {
      ok: true,
      data: {
        days,
        totals: {
          activeUsers: num(total[0]),
          newUsers: num(total[1]),
          sessions: num(total[2]),
          pageViews: num(total[3]),
          avgSessionSeconds: num(total[4]),
          engagementRate: num(total[5]),
        },
        daily: (daily?.rows ?? []).map((r) => ({
          date: r.dimensionValues?.[0]?.value ?? "",
          users: num(r.metricValues?.[0]),
          sessions: num(r.metricValues?.[1]),
        })),
        bdCities: rows(cities, true),
        bdDivisions: rows(regions, true),
        countries: rows(countries, true),
        ages: rows(ages).sort((a, b) => AGE_ORDER.indexOf(a.label) - AGE_ORDER.indexOf(b.label)),
        genders: rows(genders),
        devices: rows(devices),
        sources: rows(sources, true),
        events: rows(events),
        pages: rows(pages),
      },
    };
  } catch (err) {
    console.error("[ga4] report failed:", (err as Error).message);
    cacheLife("seconds");
    return { ok: false, reason: "error", message: (err as Error).message };
  }
}

/** Who is on the site right now (last 30 minutes). Cached for 1 minute. */
export async function getRealtimeReport(): Promise<GaResult<RealtimeReport>> {
  "use cache";
  if (!isGaConfigured()) {
    cacheLife("seconds");
    return { ok: false, reason: "not-configured" };
  }
  const metrics = [{ name: "activeUsers" }];
  const byUsers = [{ metric: { metricName: "activeUsers" }, desc: true }];
  try {
    const [locations, pages, devices] = await Promise.all([
      call<GaReport>("runRealtimeReport", {
        dimensions: [{ name: "city" }, { name: "country" }],
        metrics,
        orderBys: byUsers,
        limit: 15,
        metricAggregations: ["TOTAL"],
      }),
      call<GaReport>("runRealtimeReport", { dimensions: [{ name: "unifiedScreenName" }], metrics, orderBys: byUsers, limit: 8 }),
      call<GaReport>("runRealtimeReport", { dimensions: [{ name: "deviceCategory" }], metrics, orderBys: byUsers, limit: 5 }),
    ]);
    cacheLife({ stale: 30, revalidate: 60, expire: 600 });
    return {
      ok: true,
      data: {
        activeUsers: num(locations.totals?.[0]?.metricValues?.[0]),
        locations: rows(locations),
        pages: rows(pages),
        devices: rows(devices),
      },
    };
  } catch (err) {
    console.error("[ga4] realtime failed:", (err as Error).message);
    cacheLife("seconds");
    return { ok: false, reason: "error", message: (err as Error).message };
  }
}
