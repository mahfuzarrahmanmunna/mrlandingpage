import Link from "next/link";
import { Suspense } from "react";
import { AdminSkeleton } from "@/components/admin/AdminSkeleton";
import { Card, PageHeader } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth/session";
import { gaConsoleUrl, getRealtimeReport, getVisitorReport, type GaResult, type Row } from "@/lib/ga4";

type SP = Promise<Record<string, string | string[] | undefined>>;

const RANGES = [
  { days: 1, label: "Today" },
  { days: 7, label: "7 days" },
  { days: 28, label: "28 days" },
  { days: 90, label: "90 days" },
];

const nf = new Intl.NumberFormat("en-US");
const fmt = (n: number) => nf.format(Math.round(n));

export default function AnalyticsPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Analytics searchParams={searchParams} />
    </Suspense>
  );
}

async function Analytics({ searchParams }: { searchParams: SP }) {
  await requireAdminPage();
  const sp = await searchParams;
  const raw = Number(Array.isArray(sp.range) ? sp.range[0] : sp.range);
  const days = RANGES.some((r) => r.days === raw) ? raw : 28;

  const [report, live] = await Promise.all([getVisitorReport(days), getRealtimeReport()]);

  return (
    <>
      <PageHeader
        title="Visitors"
        subtitle="Google Analytics 4 · who visits the store, from where, and how"
        actions={
          <div className="flex flex-wrap items-center gap-1">
            {RANGES.map((r) => (
              <Link
                key={r.days}
                href={`?range=${r.days}`}
                aria-current={r.days === days ? "page" : undefined}
                className={`rounded-[var(--radius-sm)] px-3 py-1.5 text-sm transition ${
                  r.days === days ? "bg-ink text-porcelain" : "text-graphite hover:bg-linen hover:text-ink"
                }`}
              >
                {r.label}
              </Link>
            ))}
            <a href={gaConsoleUrl()} target="_blank" rel="noreferrer" className="ml-2 text-sm text-graphite underline hover:text-ink">
              Open GA4 ↗
            </a>
          </div>
        }
      />

      {!report.ok ? (
        <SetupNotice result={report} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Visitors" value={fmt(report.data.totals.activeUsers)} sub={`${fmt(report.data.totals.newUsers)} new`} />
            <Stat label="Visits (sessions)" value={fmt(report.data.totals.sessions)} sub={`${fmt(report.data.totals.pageViews)} page views`} />
            <Stat
              label="Avg. visit length"
              value={duration(report.data.totals.avgSessionSeconds)}
              sub={`${Math.round(report.data.totals.engagementRate * 100)}% engaged visits`}
            />
            <LiveStat live={live} />
          </div>

          <Card title={`Visitors per day · last ${days === 1 ? "24 hours" : `${days} days`}`} className="mt-6">
            <DailyChart daily={report.data.daily} />
          </Card>

          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <Card title="Bangladesh · by city">
              <Bars rows={report.data.bdCities} empty="No visits from Bangladesh yet." showSessions />
            </Card>
            <Card title="Bangladesh · by division">
              <Bars rows={report.data.bdDivisions} empty="No visits from Bangladesh yet." showSessions />
            </Card>
            <Card title="Age of visitors">
              <Bars rows={report.data.ages} empty="No age data yet." note={DEMOGRAPHICS_NOTE} />
            </Card>
            <Card title="Gender">
              <Bars rows={report.data.genders} empty="No gender data yet." note={DEMOGRAPHICS_NOTE} />
            </Card>
            <Card title="Countries">
              <Bars rows={report.data.countries} empty="No visits yet." showSessions />
            </Card>
            <Card title="Devices">
              <Bars rows={report.data.devices} empty="No visits yet." />
            </Card>
            <Card title="Where visitors came from (source / medium)">
              <Bars rows={report.data.sources} empty="No visits yet." unit="visits" />
            </Card>
            <Card title="Actions on the site (events)">
              <Bars rows={report.data.events.map((r) => ({ ...r, label: EVENT_LABELS[r.label] ?? r.label }))} empty="No events yet." unit="times" />
            </Card>
          </div>

          {live.ok ? (
            <div className="mt-6 grid gap-6 xl:grid-cols-3">
              <Card title="Right now · location (last 30 min)">
                <Bars rows={live.data.locations} empty="Nobody on the site right now." />
              </Card>
              <Card title="Right now · page">
                <Bars rows={live.data.pages} empty="Nobody on the site right now." />
              </Card>
              <Card title="Right now · device">
                <Bars rows={live.data.devices} empty="Nobody on the site right now." />
              </Card>
            </div>
          ) : null}

          <p className="mt-6 text-xs leading-relaxed text-mist">
            Google Analytics never reveals who a visitor is personally (name, phone, exact address) — it reports anonymous totals.
            For named customers, see Orders and Leads. Figures refresh every few minutes; very small numbers can be hidden by Google
            to protect privacy.
          </p>
        </>
      )}
    </>
  );
}

const DEMOGRAPHICS_NOTE =
  "Age & gender come from Google signals (signed-in Google users) and appear only once enough people visit. \"unknown\" = Google could not tell.";

const EVENT_LABELS: Record<string, string> = {
  page_view: "Page viewed",
  session_start: "Visit started",
  first_visit: "First-time visit",
  user_engagement: "Engaged with page",
  scroll: "Scrolled to bottom",
  click: "Outbound link click",
  section_view: "Section viewed",
  view_item: "Viewed the watch",
  add_to_cart: "Added to cart",
  begin_checkout: "Started order form",
  purchase: "Order placed",
  generate_lead: "Enquiry sent",
  contact: "Clicked call / WhatsApp",
  form_start: "Started a form",
  form_submit: "Submitted a form",
  video_start: "Started the video",
};

function duration(seconds: number) {
  const s = Math.round(seconds);
  return s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`;
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-[var(--radius-md)] border border-rule bg-porcelain p-5">
      <p className="label text-mist">{label}</p>
      <p className="num mt-3 font-serif text-4xl text-ink">{value}</p>
      {sub ? <p className="mt-1 text-xs text-mist">{sub}</p> : null}
    </div>
  );
}

function LiveStat({ live }: { live: GaResult<{ activeUsers: number }> }) {
  return (
    <div className="rounded-[var(--radius-md)] border border-rule bg-porcelain p-5">
      <p className="label flex items-center gap-2 text-mist">
        <span aria-hidden className="size-2 animate-pulse rounded-full bg-success" />
        On site now
      </p>
      <p className="num mt-3 font-serif text-4xl text-ink">{live.ok ? fmt(live.data.activeUsers) : "—"}</p>
      <p className="mt-1 text-xs text-mist">active in the last 30 minutes</p>
    </div>
  );
}

function Bars({ rows, empty, note, showSessions, unit }: { rows: Row[]; empty: string; note?: string; showSessions?: boolean; unit?: string }) {
  const total = rows.reduce((n, r) => n + r.value, 0);
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <>
      {rows.length ? (
        <ul className="space-y-3 text-sm">
          {rows.map((r) => (
            <li key={r.label}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="truncate capitalize text-graphite">{r.label === "(not set)" ? "Unknown" : r.label}</span>
                <span className="num shrink-0 text-ink">
                  {fmt(r.value)}
                  {unit ? <span className="text-mist"> {unit}</span> : null}
                  <span className="ml-2 text-xs text-mist">{total ? Math.round((r.value / total) * 100) : 0}%</span>
                  {showSessions && r.sessions !== undefined ? <span className="ml-2 text-xs text-mist">· {fmt(r.sessions)} visits</span> : null}
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-linen">
                <div className="h-full rounded-full bg-champagne" style={{ width: `${(r.value / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-mist">{empty}</p>
      )}
      {note ? <p className="mt-4 text-xs leading-relaxed text-mist">{note}</p> : null}
    </>
  );
}

function DailyChart({ daily }: { daily: { date: string; users: number; sessions: number }[] }) {
  if (!daily.length) return <p className="text-sm text-mist">No visits in this period yet.</p>;
  const max = Math.max(1, ...daily.map((d) => d.users));
  const label = (d: string) => `${d.slice(6, 8)}/${d.slice(4, 6)}`;
  const step = Math.ceil(daily.length / 10);
  return (
    <div>
      <div className="flex h-40 items-end gap-[2px]" role="img" aria-label="Daily visitors bar chart">
        {daily.map((d) => (
          <div key={d.date} className="group relative flex h-full flex-1 flex-col justify-end">
            <div
              className="min-h-[2px] rounded-t-sm bg-champagne transition group-hover:bg-ink"
              style={{ height: `${(d.users / max) * 100}%` }}
              title={`${label(d.date)}: ${d.users} visitors, ${d.sessions} visits`}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-[2px] text-[0.65rem] text-mist">
        {daily.map((d, i) => (
          <span key={d.date} className="flex-1 text-center">
            {i % step === 0 ? label(d.date) : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

function SetupNotice({ result }: { result: GaResult<unknown> }) {
  if (result.ok) return null;
  return (
    <Card title={result.reason === "not-configured" ? "Connect Google Analytics" : "Could not load Google Analytics"}>
      {result.reason === "error" ? (
        <p className="mb-4 rounded-[var(--radius-sm)] border-l-2 border-danger bg-danger-soft px-4 py-3 text-sm text-danger">{result.message}</p>
      ) : null}
      <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-graphite">
        <li>
          In <strong>analytics.google.com</strong> create a GA4 property and a Web data stream for the site. Copy the{" "}
          <strong>Measurement ID</strong> (G-…) into a GA4 tag in Google Tag Manager, and the numeric{" "}
          <strong>Property ID</strong> (Admin → Property details) into <code>GA_PROPERTY_ID</code>.
        </li>
        <li>
          In <strong>console.cloud.google.com</strong> enable the <strong>Google Analytics Data API</strong>, create a{" "}
          <strong>service account</strong> and a JSON key. Put its <code>client_email</code> into <code>GA_CLIENT_EMAIL</code> and{" "}
          <code>private_key</code> into <code>GA_PRIVATE_KEY</code>.
        </li>
        <li>
          In GA4 Admin → <strong>Property access management</strong>, add the service-account email as a <strong>Viewer</strong>.
        </li>
        <li>
          For age & gender: GA4 Admin → Data collection → turn on <strong>Google signals</strong>.
        </li>
        <li>Redeploy the site. Data appears within a few minutes (age/gender take 24–48 hours).</li>
      </ol>
    </Card>
  );
}
