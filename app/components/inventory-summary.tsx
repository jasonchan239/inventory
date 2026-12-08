"use client";

import { useMemo } from "react";
import { buildInventorySummary, type CsvTable } from "@/lib/csv";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const numberFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2,
});

function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

type InventorySummaryProps = {
  table: CsvTable;
  generated: boolean;
  onGenerate: () => void;
};

export default function InventorySummary({
  table,
  generated,
  onGenerate,
}: InventorySummaryProps) {
  const summary = useMemo(() => buildInventorySummary(table), [table]);

  if (!summary) {
    return (
      <p className="rounded-lg border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
        Upload a CSV with Name, Quantity, Cost, Price, and Sold columns to see
        profit and unsold inventory.
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Profit &amp; unsold inventory
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Profit = (Price − Cost) × Sold · Unsold = Quantity − Sold · Unsold
            cost = Cost × Unsold
          </p>
        </div>

        {generated ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
              {formatCurrency(summary.totals.profit)} total profit
            </span>
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
              {formatNumber(summary.totals.unsold)} unsold
            </span>
          </div>
        ) : (
          <button
            type="button"
            onClick={onGenerate}
            className="inline-flex items-center justify-center rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Generate summary
          </button>
        )}
      </div>

      {generated ? (
        summary.rows.length > 0 ? (
          <div className="overflow-x-auto border-t border-zinc-200 dark:border-zinc-800">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
                  <th
                    scope="col"
                    className="whitespace-nowrap px-2 py-3 font-semibold text-zinc-700 sm:px-4 dark:text-zinc-200"
                  >
                    Name
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-2 py-3 text-right font-semibold text-zinc-700 sm:px-4 dark:text-zinc-200"
                  >
                    Sold
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-2 py-3 text-right font-semibold text-zinc-700 sm:px-4 dark:text-zinc-200"
                  >
                    Profit
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-2 py-3 text-right font-semibold text-zinc-700 sm:px-4 dark:text-zinc-200"
                  >
                    Unsold
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-2 py-3 text-right font-semibold text-zinc-700 sm:px-4 dark:text-zinc-200"
                  >
                    Unsold cost
                  </th>
                </tr>
              </thead>
              <tbody>
                {summary.rows.map((row, index) => (
                  <tr
                    key={index}
                    className="border-b border-zinc-100 last:border-0 hover:bg-zinc-50 dark:border-zinc-800/80 dark:hover:bg-zinc-900/60"
                  >
                    <td className="px-2 py-3 font-medium text-zinc-900 sm:px-4 dark:text-zinc-50">
                      {row.name !== "" ? (
                        row.name
                      ) : (
                        <span className="text-zinc-400 dark:text-zinc-600">
                          —
                        </span>
                      )}
                    </td>
                    <td className="px-2 py-3 text-right tabular-nums text-zinc-600 sm:px-4 dark:text-zinc-300">
                      {formatNumber(row.sold)}
                    </td>
                    <td
                      className={`px-2 py-3 text-right tabular-nums sm:px-4 ${
                        row.profit < 0
                          ? "text-red-600 dark:text-red-400"
                          : "text-emerald-700 dark:text-emerald-300"
                      }`}
                    >
                      {formatCurrency(row.profit)}
                    </td>
                    <td
                      className={`px-2 py-3 text-right tabular-nums sm:px-4 ${
                        row.unsold < 0
                          ? "text-red-600 dark:text-red-400"
                          : "text-zinc-600 dark:text-zinc-300"
                      }`}
                    >
                      {formatNumber(row.unsold)}
                    </td>
                    <td
                      className={`px-2 py-3 text-right tabular-nums sm:px-4 ${
                        row.unsoldCost < 0
                          ? "text-red-600 dark:text-red-400"
                          : "text-zinc-600 dark:text-zinc-300"
                      }`}
                    >
                      {formatCurrency(row.unsoldCost)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-zinc-200 bg-zinc-50 font-semibold dark:border-zinc-800 dark:bg-zinc-900">
                  <td className="px-2 py-3 text-zinc-900 sm:px-4 dark:text-zinc-50">
                    Total
                  </td>
                  <td className="px-2 py-3 text-right tabular-nums text-zinc-900 sm:px-4 dark:text-zinc-50">
                    {formatNumber(summary.totals.sold)}
                  </td>
                  <td className="px-2 py-3 text-right tabular-nums text-zinc-900 sm:px-4 dark:text-zinc-50">
                    {formatCurrency(summary.totals.profit)}
                  </td>
                  <td className="px-2 py-3 text-right tabular-nums text-zinc-900 sm:px-4 dark:text-zinc-50">
                    {formatNumber(summary.totals.unsold)}
                  </td>
                  <td className="px-2 py-3 text-right tabular-nums text-zinc-900 sm:px-4 dark:text-zinc-50">
                    {formatCurrency(summary.totals.unsoldCost)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        ) : (
          <div className="border-t border-zinc-200 px-6 py-12 text-center dark:border-zinc-800">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              No rows to summarize.
            </p>
          </div>
        )
      ) : null}
    </div>
  );
}
