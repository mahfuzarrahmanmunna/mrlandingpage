"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { bnDateTime, bn, bnMoney } from "@/lib/format";
import type { OrderConfirmation } from "@/lib/types";
import { ContactActions } from "./PurchaseControls";
import { useText } from "./StorefrontProvider";

export function OrderSuccess({ order, onContinue }: { order: OrderConfirmation; onContinue: () => void }) {
  const t = useText();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const money = (n: number) => bnMoney(n, order.currency);
  const isCod = order.paymentMethod === "cod";

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="mx-auto max-w-3xl" role="status" aria-live="polite">
      <div className="rounded-[var(--radius-md)] border-2 border-champagne bg-white p-6 shadow-lift sm:p-10">
        <div className="flex items-center gap-3 text-success">
          <span className="grid size-12 place-items-center rounded-full bg-success text-white">
            <Icon name="check" size={24} strokeWidth={2.5} />
          </span>
          <p className="text-lg font-bold">{t(isCod ? "successCod" : order.paymentStatus === "paid" ? "successPaid" : "successOther")}</p>
        </div>

        <h3 ref={headingRef} tabIndex={-1} className="display mt-5 text-3xl text-ink outline-none sm:text-4xl">
          {t("successThanks", { name: order.customerName })}
        </h3>
        <p className="mt-4 max-w-xl leading-relaxed text-graphite">
          {t(isCod ? "successTextCod" : "successTextOther")}
        </p>

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <div className="rounded-[var(--radius-sm)] bg-linen p-5">
            <p className="label text-mist">{t("successNumber")}</p>
            <p className="num mt-2 text-2xl font-extrabold tracking-wide text-ink">{order.orderNumber}</p>
            <p className="mt-1 text-xs text-mist">{bnDateTime(order.createdAt)}</p>
          </div>
          <div className="rounded-[var(--radius-sm)] bg-linen p-5">
            <p className="label text-mist">{t("successTotal")}</p>
            <p className="num mt-2 text-2xl font-extrabold text-champagne-ink">{money(order.total)}</p>
            <p className="mt-1 text-xs text-mist">{t(isCod ? "successPayCod" : "successPayOnline")}</p>
          </div>
        </div>

        <dl className="num mt-6 space-y-3 text-sm">
          {order.items.map((item) => (
            <div key={item.sku} className="flex justify-between gap-4">
              <dt className="text-graphite">
                {item.title} — {item.variantName} <span className="text-mist">× {bn(item.quantity)}</span>
              </dt>
              <dd className="text-ink">{money(item.lineTotal)}</dd>
            </div>
          ))}
          <div className="flex justify-between">
            <dt className="text-graphite">{t("summaryDelivery")} · {order.deliveryZone}</dt>
            <dd className="text-ink">{order.deliveryFee === 0 ? t("free") : money(order.deliveryFee)}</dd>
          </div>
          {order.discount > 0 ? (
            <div className="flex justify-between">
              <dt className="text-graphite">{t("summaryDiscount")}</dt>
              <dd className="text-success">−{money(order.discount)}</dd>
            </div>
          ) : null}
        </dl>

        <div className="mt-8 border-t border-rule-soft pt-6">
          <p className="text-base font-bold text-ink">{t("successNext")}</p>
          <ol className="mt-4 space-y-3 text-sm text-graphite">
            <li className="flex gap-3">
              <span className="num grid size-6 shrink-0 place-items-center rounded-full bg-champagne-soft text-xs font-bold text-champagne-ink">১</span> {t("successStep1")}
            </li>
            <li className="flex gap-3">
              <span className="num grid size-6 shrink-0 place-items-center rounded-full bg-champagne-soft text-xs font-bold text-champagne-ink">২</span> {t("successStep2")}
            </li>
            <li className="flex gap-3">
              <span className="num grid size-6 shrink-0 place-items-center rounded-full bg-champagne-soft text-xs font-bold text-champagne-ink">৩</span>
              {t(isCod ? "successStep3Cod" : "successStep3Other")}
            </li>
          </ol>
          {t("successKeep") ? <p className="mt-5 text-xs text-mist">{t("successKeep")}</p> : null}
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <Button variant="secondary" onClick={onContinue} icon={<Icon name="arrow-left" size={16} />} className="whitespace-normal text-center">
            {t("successAgain")}
          </Button>
          <ContactActions compact />
        </div>
      </div>
    </div>
  );
}
