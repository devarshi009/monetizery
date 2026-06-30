"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  calculateQuoteBreakdown,
  type FeatureDefinition,
  type ProductDefinition,
  type QuoteSelection,
  type TermLength,
} from "../lib/pricing";

const sampleCatalog: ProductDefinition = {
  id: "crm-suite",
  name: "CRM Suite",
  tiers: [
    { id: "starter", name: "Starter", basePrice: 40 },
    { id: "growth", name: "Growth", basePrice: 80 },
    { id: "enterprise", name: "Enterprise", basePrice: 140 },
  ],
  features: [
    {
      id: "sso",
      name: "Single Sign-On",
      availability: {
        starter: "unavailable",
        growth: "addon",
        enterprise: "included",
      },
      addonPricing: { growth: { model: "fixed", amount: 200 } },
    },
    {
      id: "automation",
      name: "Workflow Automation",
      availability: {
        starter: "included",
        growth: "included",
        enterprise: "included",
      },
    },
    {
      id: "api",
      name: "API Access",
      availability: {
        starter: "unavailable",
        growth: "addon",
        enterprise: "included",
      },
      addonPricing: { growth: { model: "percent", amount: 10 } },
    },
    {
      id: "dedicated-support",
      name: "Dedicated Support",
      availability: {
        starter: "addon",
        growth: "addon",
        enterprise: "included",
      },
      addonPricing: {
        starter: { model: "per-seat", amount: 5 },
        growth: { model: "per-seat", amount: 8 },
      },
    },
  ],
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatTerm(term: TermLength) {
  return term === "two-year" ? "2-year" : term.replace("-", " ");
}

export default function Home() {
  const [catalog, setCatalog] = useState<ProductDefinition>(sampleCatalog);
  const [selection, setSelection] = useState<QuoteSelection>({
    quoteName: "Acme Corp - Q3 2026 proposal",
    customerName: "Acme Corp",
    productId: sampleCatalog.id,
    tierId: sampleCatalog.tiers[1].id,
    seats: 12,
    termLength: "annual",
    selectedAddons: [],
    discountPercent: 0,
  });
  const [savedQuoteUrl, setSavedQuoteUrl] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  const selectedTier = useMemo(
    () => catalog.tiers.find((tier) => tier.id === selection.tierId),
    [catalog.tiers, selection.tierId],
  );

  const availableFeatures = useMemo(() => {
    return catalog.features.filter((feature) => {
      const availability = feature.availability[selection.tierId];
      return availability === "addon" || availability === "included";
    });
  }, [catalog.features, selection.tierId]);

  const breakdown = useMemo(() => {
    return calculateQuoteBreakdown(catalog, selection);
  }, [catalog, selection]);

  // const handleSaveQuote = () => {
  //   const payload = {
  //     quoteName: selection.quoteName,
  //     customerName: selection.customerName,
  //     productSnapshot: catalog,
  //     selection,
  //     breakdown,
  //     createdAt: new Date().toISOString(),
  //   };

  //   const fallbackId =
  //     typeof crypto !== "undefined" && "randomUUID" in crypto
  //       ? crypto.randomUUID()
  //       : `${Date.now()}`;
  //   const encoded = encodeURIComponent(
  //     btoa(JSON.stringify({ ...payload, id: fallbackId })),
  //   );
  //   const url = `/quotes/${fallbackId}?quote=${encoded}`;
  //   setSavedQuoteUrl(url);
  //   setSaveStatus("Quote saved successfully.");

  //   // Fire off async persistence in the background without blocking the UI
  //   fetch("/api/quotes", {
  //     method: "POST",
  //     headers: { "Content-Type": "application/json" },
  //     body: JSON.stringify(payload),
  //   }).catch(() => {
  //     // Silently ignore API failures; the fallback URL is already shown
  //   });

  //   fetch("/api/catalog", {
  //     method: "POST",
  //     headers: { "Content-Type": "application/json" },
  //     body: JSON.stringify(catalog),
  //   }).catch(() => {
  //     // Silently ignore catalog persistence failures
  //   });
  // };



  const handleSaveQuote = () => {
    const payload = {
      quoteName: selection.quoteName,
      customerName: selection.customerName,
      productSnapshot: catalog,
      selection,
      breakdown,
      createdAt: new Date().toISOString(),
    };

    const fallbackId =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}`;

    // btoa() only handles Latin1; encode to UTF-8 bytes first so any
    // unicode in quote/customer names or catalog text doesn't throw.
    const jsonString = JSON.stringify({ ...payload, id: fallbackId });
    const utf8Safe = btoa(
      encodeURIComponent(jsonString).replace(
        /%([0-9A-F]{2})/g,
        (_, hex) => String.fromCharCode(parseInt(hex, 16)),
      ),
    );
    const encoded = encodeURIComponent(utf8Safe);
    const url = `/quotes/${fallbackId}?quote=${encoded}`;
    setSavedQuoteUrl(url);
    setSaveStatus("Quote saved successfully.");

    // Fire off async persistence in the background without blocking the UI
    fetch("/api/quotes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: jsonString,
    }).catch(() => {
      // Silently ignore API failures; the fallback URL is already shown
    });

    fetch("/api/catalog", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(catalog),
    }).catch(() => {
      // Silently ignore catalog persistence failures
    });
  }; 
  //
  const toggleAddon = (featureId: string) => {
    setSelection((current) => {
      const exists = current.selectedAddons.some(
        (addon) => addon.featureId === featureId,
      );
      if (exists) {
        return {
          ...current,
          selectedAddons: current.selectedAddons.filter(
            (addon) => addon.featureId !== featureId,
          ),
        };
      }

      return {
        ...current,
        selectedAddons: [...current.selectedAddons, { featureId }],
      };
    });
  };

  const updateSelectedAddonSeats = (featureId: string, value: number) => {
    setSelection((current) => ({
      ...current,
      selectedAddons: current.selectedAddons.map((addon) =>
        addon.featureId === featureId ? { ...addon, seats: value } : addon,
      ),
    }));
  };

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10 text-slate-900">
      <div className="mx-auto flex max-w-7xl flex-col gap-8">
        <header className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-600">
            Monetizely quoting studio
          </p>
          <h1 className="mt-3 text-4xl font-semibold">
            Create a quote from a small catalog
          </h1>
          <p className="mt-3 max-w-2xl text-slate-600">
            Configure your product, tier, seats, term, and optional add-ons,
            then save a shareable quote with visible math.
          </p>
        </header>

        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-semibold">Catalog setup</h2>
            <div className="mt-6 grid gap-6">
              <label className="grid gap-2 text-sm font-medium text-slate-700">
                Product name
                <input
                  aria-label="Product name"
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                  value={catalog.name}
                  onChange={(event) =>
                    setCatalog((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                />
              </label>
              <div className="space-y-3">
                <div className="text-sm font-semibold text-slate-700">
                  Tiers
                </div>
                {catalog.tiers.map((tier) => (
                  <div
                    key={tier.id}
                    className="grid gap-3 rounded-2xl border border-slate-200 p-4 md:grid-cols-2"
                  >
                    <label className="grid gap-2 text-sm font-medium text-slate-700">
                      Tier name
                      <input
                        className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                        value={tier.name}
                        onChange={(event) =>
                          setCatalog((current) => ({
                            ...current,
                            tiers: current.tiers.map((item) =>
                              item.id === tier.id
                                ? { ...item, name: event.target.value }
                                : item,
                            ),
                          }))
                        }
                      />
                    </label>
                    <label className="grid gap-2 text-sm font-medium text-slate-700">
                      Base price per seat / month
                      <input
                        type="number"
                        min="0"
                        className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                        value={tier.basePrice}
                        onChange={(event) =>
                          setCatalog((current) => ({
                            ...current,
                            tiers: current.tiers.map((item) =>
                              item.id === tier.id
                                ? {
                                    ...item,
                                    basePrice: Number(event.target.value),
                                  }
                                : item,
                            ),
                          }))
                        }
                      />
                    </label>
                  </div>
                ))}
              </div>
              <div className="space-y-3">
                <div className="text-sm font-semibold text-slate-700">
                  Features
                </div>
                {catalog.features.map((feature) => (
                  <div
                    key={feature.id}
                    className="rounded-2xl border border-slate-200 p-4"
                  >
                    <label className="grid gap-2 text-sm font-medium text-slate-700">
                      Feature name
                      <input
                        className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                        value={feature.name}
                        onChange={(event) =>
                          setCatalog((current) => ({
                            ...current,
                            features: current.features.map((item) =>
                              item.id === feature.id
                                ? { ...item, name: event.target.value }
                                : item,
                            ),
                          }))
                        }
                      />
                    </label>
                    <div className="mt-4 space-y-3">
                      {catalog.tiers.map((tier) => {
                        const availability =
                          feature.availability[tier.id] ?? "unavailable";
                        const pricing = feature.addonPricing?.[tier.id];
                        return (
                          <div
                            key={`${feature.id}-${tier.id}`}
                            className="grid gap-3 rounded-2xl border border-slate-200 p-3 md:grid-cols-[1fr_1fr]"
                          >
                            <div className="text-sm font-medium text-slate-700">
                              {tier.name}
                            </div>
                            <div className="space-y-2">
                              <select
                                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                                value={availability}
                                onChange={(event) =>
                                  setCatalog((current) => ({
                                    ...current,
                                    features: current.features.map((item) => {
                                      if (item.id !== feature.id) return item;
                                      return {
                                        ...item,
                                        availability: {
                                          ...item.availability,
                                          [tier.id]: event.target
                                            .value as FeatureDefinition["availability"][string],
                                        },
                                      };
                                    }),
                                  }))
                                }
                              >
                                <option value="included">Included</option>
                                <option value="addon">Paid add-on</option>
                                <option value="unavailable">
                                  Not available
                                </option>
                              </select>
                              {availability === "addon" ? (
                                <div className="grid gap-2 md:grid-cols-2">
                                  <select
                                    className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                                    value={pricing?.model ?? "fixed"}
                                    onChange={(event) =>
                                      setCatalog((current) => ({
                                        ...current,
                                        features: current.features.map(
                                          (item) => {
                                            if (item.id !== feature.id)
                                              return item;
                                            const existingPricing = item
                                              .addonPricing?.[tier.id] ?? {
                                              model: "fixed",
                                              amount: 0,
                                            };
                                            return {
                                              ...item,
                                              addonPricing: {
                                                ...item.addonPricing,
                                                [tier.id]: {
                                                  ...existingPricing,
                                                  model: event.target.value as
                                                    | "fixed"
                                                    | "per-seat"
                                                    | "percent",
                                                },
                                              },
                                            };
                                          },
                                        ),
                                      }))
                                    }
                                  >
                                    <option value="fixed">Fixed</option>
                                    <option value="per-seat">Per seat</option>
                                    <option value="percent">
                                      Percent of product
                                    </option>
                                  </select>
                                  <input
                                    type="number"
                                    min="0"
                                    className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                                    value={pricing?.amount ?? 0}
                                    onChange={(event) =>
                                      setCatalog((current) => ({
                                        ...current,
                                        features: current.features.map(
                                          (item) => {
                                            if (item.id !== feature.id)
                                              return item;
                                            const existingPricing = item
                                              .addonPricing?.[tier.id] ?? {
                                              model: "fixed",
                                              amount: 0,
                                            };
                                            return {
                                              ...item,
                                              addonPricing: {
                                                ...item.addonPricing,
                                                [tier.id]: {
                                                  ...existingPricing,
                                                  amount: Number(
                                                    event.target.value,
                                                  ),
                                                },
                                              },
                                            };
                                          },
                                        ),
                                      }))
                                    }
                                  />
                                </div>
                              ) : null}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="space-y-8">
            <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
              <h2 className="text-2xl font-semibold">Quote builder</h2>
              <div className="mt-6 grid gap-6">
                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Quote name
                  <input
                    aria-label="Quote name"
                    className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                    value={selection.quoteName}
                    onChange={(event) =>
                      setSelection({
                        ...selection,
                        quoteName: event.target.value,
                      })
                    }
                  />
                </label>
                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Customer name
                  <input
                    aria-label="Customer name"
                    className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                    value={selection.customerName}
                    onChange={(event) =>
                      setSelection({
                        ...selection,
                        customerName: event.target.value,
                      })
                    }
                  />
                </label>
                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Tier
                  <select
                    className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                    value={selection.tierId}
                    onChange={(event) =>
                      setSelection({ ...selection, tierId: event.target.value })
                    }
                  >
                    {catalog.tiers.map((tier) => (
                      <option key={tier.id} value={tier.id}>
                        {tier.name} — {formatCurrency(tier.basePrice)}
                        /seat/month
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Seats
                  <input
                    aria-label="Seats"
                    type="number"
                    min="1"
                    className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                    value={selection.seats}
                    onChange={(event) =>
                      setSelection({
                        ...selection,
                        seats: Number(event.target.value),
                      })
                    }
                  />
                </label>
                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Term length
                  <select
                    className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                    value={selection.termLength}
                    onChange={(event) =>
                      setSelection({
                        ...selection,
                        termLength: event.target.value as TermLength,
                      })
                    }
                  >
                    <option value="monthly">Monthly</option>
                    <option value="annual">Annual (15% off)</option>
                    <option value="two-year">Two-year (25% off)</option>
                  </select>
                </label>
                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Discount %
                  <input
                    type="number"
                    min="0"
                    max="100"
                    className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                    value={selection.discountPercent}
                    onChange={(event) =>
                      setSelection({
                        ...selection,
                        discountPercent: Number(event.target.value),
                      })
                    }
                  />
                </label>
              </div>

              <div className="mt-8">
                <h3 className="text-lg font-semibold">
                  Available add-ons for {selectedTier?.name}
                </h3>
                <div className="mt-4 space-y-3">
                  {availableFeatures.map((feature) => {
                    const isSelected = selection.selectedAddons.some(
                      (addon) => addon.featureId === feature.id,
                    );
                    const pricing = feature.addonPricing?.[selection.tierId];
                    const selectedAddon = selection.selectedAddons.find(
                      (addon) => addon.featureId === feature.id,
                    );
                    return (
                      <div
                        key={feature.id}
                        className="rounded-2xl border border-slate-200 p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="font-medium text-slate-900">
                              {feature.name}
                            </div>
                            <div className="mt-1 text-sm text-slate-500">
                              {pricing
                                ? `${pricing.model === "percent" ? `${pricing.amount}% of product cost` : pricing.model === "per-seat" ? `$${pricing.amount}/seat` : formatCurrency(pricing.amount)}`
                                : "Available as included feature"}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleAddon(feature.id)}
                            className={`rounded-full px-3 py-2 text-sm font-semibold ${isSelected ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700"}`}
                          >
                            {isSelected ? "Selected" : "Select"}
                          </button>
                        </div>
                        {isSelected && pricing?.model === "per-seat" ? (
                          <label className="mt-3 grid gap-2 text-sm font-medium text-slate-700">
                            Add-on seats
                            <input
                              type="number"
                              min="1"
                              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                              value={selectedAddon?.seats ?? selection.seats}
                              onChange={(event) =>
                                updateSelectedAddonSeats(
                                  feature.id,
                                  Number(event.target.value),
                                )
                              }
                            />
                          </label>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
              <h2 className="text-2xl font-semibold">Quote preview</h2>
              <div className="mt-6 space-y-4">
                <div className="rounded-2xl bg-slate-950 p-6 text-white">
                  <p className="text-sm uppercase tracking-[0.2em] text-slate-400">
                    Estimated total
                  </p>
                  <p className="mt-2 text-4xl font-semibold">
                    {formatCurrency(breakdown.total)}
                  </p>
                  <p className="mt-3 text-sm text-slate-300">
                    {selectedTier?.name} tier • {selection.seats} seats •{" "}
                    {formatTerm(selection.termLength)}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between text-sm text-slate-600">
                    <span>Base product</span>
                    <span>{formatCurrency(breakdown.lines[0].amount)}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-sm text-slate-600">
                    <span>Add-ons</span>
                    <span>
                      {formatCurrency(
                        breakdown.addOnLines.reduce(
                          (sum, item) => sum + item.amount,
                          0,
                        ),
                      )}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-sm text-slate-600">
                    <span>Discount</span>
                    <span>-{formatCurrency(breakdown.discountAmount)}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3 text-base font-semibold text-slate-900">
                    <span>Total</span>
                    <span>{formatCurrency(breakdown.total)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
              <h2 className="text-2xl font-semibold">Save quote</h2>
              <p className="mt-2 text-sm text-slate-600">
                The quote gets a shareable URL that opens a read-only view.
              </p>
              <button
                type="button"
                onClick={handleSaveQuote}
                className="mt-6 rounded-full bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Save quote
              </button>
              {/* {saveStatus ? (
                <div
                  className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
                  data-testid="save-status"
                  role="status"
                  aria-live="polite"
                >
                  <p className="font-semibold">{saveStatus}</p>
                  <Link
                    href={savedQuoteUrl}
                    className="mt-2 inline-flex font-semibold text-emerald-800 underline"
                  >
                    Open shareable quote
                  </Link>
                </div>
              ) : null} */}

              {saveStatus && savedQuoteUrl ? (
                <div
                  className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
                  data-testid="save-status"
                  role="status"
                  aria-live="polite"
                >
                  <p className="font-semibold">{saveStatus}</p>
                  <Link
                    href={savedQuoteUrl}
                    className="mt-2 inline-flex font-semibold text-emerald-800 underline"
                  >
                    Open shareable quote
                  </Link>
                </div>
              ) : null}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}




