"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";

interface QuotePayload {
  id: string;
  quoteName: string;
  customerName: string;
  productSnapshot: {
    id: string;
    name: string;
    tiers: Array<{ id: string; name: string; basePrice: number }>;
    features: Array<{
      id: string;
      name: string;
      availability: Record<string, "included" | "addon" | "unavailable">;
      addonPricing?: Record<
        string,
        { model: "fixed" | "per-seat" | "percent"; amount: number }
      >;
    }>;
  };
  selection: {
    quoteName: string;
    customerName: string;
    productId: string;
    tierId: string;
    seats: number;
    termLength: "monthly" | "annual" | "two-year";
    selectedAddons: Array<{ featureId: string; seats?: number }>;
    discountPercent: number;
  };
  breakdown: {
    lines: Array<{ label: string; amount: number; details: string }>;
    addOnLines: Array<{ label: string; amount: number; details: string }>;
    subtotal: number;
    discountAmount: number;
    total: number;
  };
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

export default function QuotePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const [quote, setQuote] = useState<QuotePayload | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const encoded = searchParams.get("quote");
    const fetchQuote = async () => {
      if (encoded) {
        try {
          const decoded = atob(decodeURIComponent(encoded));
          const parsed = JSON.parse(decoded) as QuotePayload;
          setQuote(parsed);
          return;
        } catch {
          setError("This quote could not be decoded.");
        }
      }

      try {
        const response = await fetch(`/api/quotes/${params.quoteId}`);
        if (!response.ok) {
          throw new Error("Missing quote");
        }
        const parsed = (await response.json()) as QuotePayload;
        setQuote(parsed);
      } catch {
        setError("This quote could not be loaded from the backend.");
      }
    };

    void fetchQuote();
  }, [params.quoteId, searchParams]);

  const quoteId = useMemo(() => params.quoteId, [params]);

  if (error) {
    return (
      <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-6 px-6 py-12">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-slate-500">
          Quote view
        </p>
        <h1 className="text-3xl font-semibold text-slate-900">
          We could not load this quote
        </h1>
        <p className="text-slate-600">{error}</p>
        <Link
          href="/"
          className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
        >
          Create a new quote
        </Link>
      </main>
    );
  }

  if (!quote) {
    return (
      <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-6 px-6 py-12">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-slate-500">
          Quote view
        </p>
        <h1 className="text-3xl font-semibold text-slate-900">
          Loading quote…
        </h1>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-8 px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-slate-500">
            Shareable quote
          </p>
          <h1 className="text-3xl font-semibold text-slate-900">
            {quote.quoteName}
          </h1>
          <p className="mt-2 text-slate-600">
            Prepared for {quote.customerName}
          </p>
        </div>
        <Link
          href="/"
          className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Build another quote
        </Link>
      </div>

      <section className="grid gap-6 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
              Proposal details
            </p>
            <dl className="mt-3 grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
              <div>
                <dt className="font-semibold text-slate-500">Product</dt>
                <dd>{quote.productSnapshot.name}</dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500">Tier</dt>
                <dd>
                  {quote.productSnapshot.tiers.find(
                    (tier) => tier.id === quote.selection.tierId,
                  )?.name ?? "Unknown tier"}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500">Seats</dt>
                <dd>{quote.selection.seats}</dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500">Term</dt>
                <dd>{quote.selection.termLength.replace("-", " ")}</dd>
              </div>
            </dl>
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
              Add-ons
            </p>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              {quote.selection.selectedAddons.length === 0 ? (
                <li>No add-ons selected.</li>
              ) : (
                quote.selection.selectedAddons.map((addon) => {
                  const feature = quote.productSnapshot.features.find(
                    (item) => item.id === addon.featureId,
                  );
                  return (
                    <li key={addon.featureId}>
                      • {feature?.name ?? "Feature"}
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        </div>
        <div className="rounded-2xl bg-slate-950 p-6 text-white">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
            Total
          </p>
          <p className="mt-3 text-4xl font-semibold">
            {formatCurrency(quote.breakdown.total)}
          </p>
          <p className="mt-4 text-sm text-slate-300">
            Discount applied: {quote.selection.discountPercent}%
          </p>
          <p className="mt-2 text-sm text-slate-400">Quote ID: {quoteId}</p>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900">
            Line-item breakdown
          </h2>
          <p className="text-sm text-slate-500">
            Visible math for each component
          </p>
        </div>
        <div className="mt-6 space-y-4">
          {quote.breakdown.lines.map((line) => (
            <div
              key={line.label}
              className="flex flex-col gap-1 rounded-2xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-semibold text-slate-900">{line.label}</p>
                <p className="text-sm text-slate-500">{line.details}</p>
              </div>
              <p className="text-lg font-semibold text-slate-900">
                {formatCurrency(line.amount)}
              </p>
            </div>
          ))}
          {quote.breakdown.addOnLines.map((line) => (
            <div
              key={line.label}
              className="flex flex-col gap-1 rounded-2xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-semibold text-slate-900">{line.label}</p>
                <p className="text-sm text-slate-500">{line.details}</p>
              </div>
              <p className="text-lg font-semibold text-slate-900">
                {formatCurrency(line.amount)}
              </p>
            </div>
          ))}
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
            <div className="flex items-center justify-between text-sm text-slate-600">
              <span>Subtotal</span>
              <span>{formatCurrency(quote.breakdown.subtotal)}</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-sm text-slate-600">
              <span>Discount</span>
              <span>-{formatCurrency(quote.breakdown.discountAmount)}</span>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3 text-base font-semibold text-slate-900">
              <span>Total</span>
              <span>{formatCurrency(quote.breakdown.total)}</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
