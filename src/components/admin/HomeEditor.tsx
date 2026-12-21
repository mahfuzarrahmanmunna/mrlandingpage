"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { OPTIONAL_KEYS, RICH_KEYS, TEXT_DEFAULTS, TEXT_MAX, placeholders, type TextKey } from "@/lib/site-text";
import { ICONS, type HighlightRow, type HomeForm } from "./home-form";
import { HOME_SECTIONS, type HomeExtra } from "./home-sections";
import { ListEditor } from "./ListEditor";
import { SaveBar } from "./SaveBar";
import { AdminField, Card, inputCls } from "./ui";
import { useAdminRequest } from "./useAdminSave";

function HighlightList({ items, onChange, max, addLabel }: { items: HighlightRow[]; onChange: (v: HighlightRow[]) => void; max: number; addLabel: string }) {
  return (
    <ListEditor
      items={items}
      onChange={onChange}
      max={max}
      addLabel={addLabel}
      empty="None yet — this section is hidden on the storefront until you add verified items."
      create={(): HighlightRow => ({ icon: "spark", title: "", text: "" })}
      render={(h, update) => (
        <div className="grid gap-3 sm:grid-cols-[140px_1fr]">
          <AdminField label="Icon">
            <select className={inputCls} value={h.icon} onChange={(e) => update({ icon: e.target.value as HighlightRow["icon"] })}>
              {ICONS.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>
          </AdminField>
          <AdminField label="Title">
            <input className={inputCls} value={h.title} onChange={(e) => update({ title: e.target.value })} />
          </AdminField>
          <AdminField label="Text" className="sm:col-span-2">
            <input className={inputCls} value={h.text} onChange={(e) => update({ text: e.target.value })} />
          </AdminField>
        </div>
      )}
    />
  );
}

function hintFor(key: TextKey) {
  const vars = placeholders(TEXT_DEFAULTS[key]).map((v) => `{${v}}`);
  return [
    vars.length ? `Keep ${vars.join(" ")}: the site fills it in.` : "",
    RICH_KEYS.has(key) ? "Put *stars* around words to make them gold." : "",
    OPTIONAL_KEYS.has(key) ? "Leave empty to hide." : "",
  ]
    .filter(Boolean)
    .join(" ");
}

function TextLine({ name, label, value, error, onChange }: { name: TextKey; label: string; value: string; error?: string; onChange: (v: string) => void }) {
  const original = TEXT_DEFAULTS[name];
  const long = original.length > 55 || value.length > 55;
  const props = {
    className: inputCls,
    value,
    maxLength: TEXT_MAX,
    "aria-invalid": error ? true : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
  };
  return (
    <div className={long ? "sm:col-span-2" : ""}>
      <AdminField label={label} error={error} hint={hintFor(name)}>
        {long ? <textarea rows={2} {...props} /> : <input {...props} />}
      </AdminField>
      {value !== original ? (
        <button type="button" onClick={() => onChange(original)} className="mt-1 min-h-8 text-left text-xs text-champagne-ink underline-offset-4 hover:underline">
          Restore original: {original}
        </button>
      ) : null}
    </div>
  );
}

export function HomeEditor({ initial }: { initial: HomeForm }) {
  const [form, setForm] = useState<HomeForm>(initial);
  const [query, setQuery] = useState("");
  const { send, saving, errors, message } = useAdminRequest();
  const set = <K extends keyof HomeForm>(k: K, v: HomeForm[K]) => setForm((f) => ({ ...f, [k]: v }));
  const nested =
    <K extends "hero" | "policies">(k: K, field: keyof HomeForm[K]) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: { ...f[k], [field]: e.target.value } }));
  const listErrors = (prefix: string) =>
    Object.entries(errors)
      .filter(([k]) => k.startsWith(prefix))
      .map(([k, v]) => (
        <p key={k} className="mt-2 text-xs text-danger">
          {k}: {v}
        </p>
      ));

  const q = query.trim().toLowerCase();
  const matches = ([key, label]: [TextKey, string]) => label.toLowerCase().includes(q) || form.texts[key].toLowerCase().includes(q);
  const sections = q
    ? HOME_SECTIONS.map((s) => ({ ...s, extra: undefined, lines: s.lines.filter(matches) })).filter((s) => s.lines.length)
    : HOME_SECTIONS;

  const extras: Record<HomeExtra, ReactNode> = {
    announcement: (
      <AdminField label="Announcement bar (top of the page)" error={errors.announcement} hint="Only publish verified claims. Leave empty to hide.">
        <input className={inputCls} value={form.announcement} onChange={(e) => set("announcement", e.target.value)} />
      </AdminField>
    ),
    hero: (
      <div className="grid gap-4 sm:grid-cols-2">
        <AdminField label="Small heading" error={errors["hero.eyebrow"]} hint="Leave empty to hide.">
          <input className={inputCls} value={form.hero.eyebrow} onChange={nested("hero", "eyebrow")} />
        </AdminField>
        <AdminField label="Headline" error={errors["hero.headline"]} hint="Leave empty to use the product title.">
          <input className={inputCls} value={form.hero.headline} onChange={nested("hero", "headline")} />
        </AdminField>
        <AdminField label="Sub-headline" error={errors["hero.subheadline"]} hint="Leave empty to hide." className="sm:col-span-2">
          <textarea rows={2} className={inputCls} value={form.hero.subheadline} onChange={nested("hero", "subheadline")} />
        </AdminField>
      </div>
    ),
    product: (
      <p className="rounded-[var(--radius-sm)] border border-rule-soft bg-ivory px-3 py-3 text-sm text-graphite">
        Product name, tagline, description, highlights, photos, colours and prices are edited under{" "}
        <Link href="/admin/product" className="font-semibold text-ink underline underline-offset-4">
          Product
        </Link>
        . Brand name, phone, address and delivery fees are under{" "}
        <Link href="/admin/settings" className="font-semibold text-ink underline underline-offset-4">
          Store settings
        </Link>
        .
      </p>
    ),
    trustHighlights: (
      <div>
        <HighlightList items={form.trustHighlights} onChange={(v) => set("trustHighlights", v)} max={6} addLabel="Add highlight" />
        {listErrors("trustHighlights")}
      </div>
    ),
    whyChoose: (
      <div>
        <HighlightList items={form.whyChoose} onChange={(v) => set("whyChoose", v)} max={8} addLabel="Add reason" />
        {listErrors("whyChoose")}
      </div>
    ),
    testimonials: (
      <div>
        <ListEditor
          items={form.testimonials}
          onChange={(v) => set("testimonials", v)}
          max={20}
          addLabel="Add testimonial"
          create={() => ({ name: "", location: "", text: "", approved: false })}
          render={(t, update) => (
            <div className="grid gap-3 sm:grid-cols-2">
              <AdminField label="Customer name">
                <input className={inputCls} value={t.name} onChange={(e) => update({ name: e.target.value })} />
              </AdminField>
              <AdminField label="Location">
                <input className={inputCls} value={t.location} onChange={(e) => update({ location: e.target.value })} />
              </AdminField>
              <AdminField label="Testimonial" className="sm:col-span-2">
                <textarea rows={2} className={inputCls} value={t.text} onChange={(e) => update({ text: e.target.value })} />
              </AdminField>
              <label className="flex items-center gap-2 text-sm text-graphite">
                <input type="checkbox" checked={t.approved} onChange={(e) => update({ approved: e.target.checked })} />
                Approved by the customer for publication
              </label>
            </div>
          )}
        />
        {listErrors("testimonials")}
      </div>
    ),
    policies: (
      <div className="grid gap-4">
        {(
          [
            ["shipping", "Delivery policy"],
            ["returns", "Returns & exchanges"],
            ["warranty", "Warranty"],
            ["privacy", "Privacy notice"],
          ] as const
        ).map(([k, label]) => (
          <AdminField key={k} label={label} error={errors[`policies.${k}`]}>
            <textarea rows={4} className={inputCls} value={form.policies[k]} onChange={nested("policies", k)} />
          </AdminField>
        ))}
      </div>
    ),
  };

  return (
    <form
      noValidate
      onSubmit={async (e) => {
        e.preventDefault();
        setQuery(""); // so a rejected line is never hidden by the search
        await send("/api/admin/home", "PUT", form, "Home page saved. The storefront has been refreshed.");
      }}
      className="grid gap-6"
    >
      <div className="grid gap-4">
        <AdminField label="Find a line" hint="Type any words you see on the page.">
          <input
            type="search"
            className={inputCls}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
          />
        </AdminField>
        {q ? null : (
          <nav aria-label="Home page sections" className="flex flex-wrap gap-2">
            {HOME_SECTIONS.map((s) => (
              <a key={s.id} href={`#edit-${s.id}`} className="flex min-h-9 items-center rounded-full border border-rule bg-porcelain px-3 text-xs text-graphite hover:border-ink hover:text-ink">
                {s.title}
              </a>
            ))}
          </nav>
        )}
      </div>

      {q && !sections.length ? <p className="text-sm text-mist">No fixed line matches. Highlights, testimonials and policies are not searched.</p> : null}

      {sections.map((s) => (
        <div key={s.id} id={`edit-${s.id}`} className="scroll-mt-6">
          <Card title={s.title}>
            <div className="grid gap-5">
              {s.hint ? <p className="text-sm text-mist">{s.hint}</p> : null}
              {s.extra?.map((x) => <div key={x}>{extras[x]}</div>)}
              {s.lines.length ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {s.lines.map(([key, label]) => (
                    <TextLine
                      key={key}
                      name={key}
                      label={label}
                      value={form.texts[key]}
                      error={errors[`texts.${key}`]}
                      onChange={(v) => setForm((f) => ({ ...f, texts: { ...f.texts, [key]: v } }))}
                    />
                  ))}
                </div>
              ) : null}
            </div>
          </Card>
        </div>
      ))}

      <SaveBar saving={saving} message={message} label="Save home page" />
    </form>
  );
}
