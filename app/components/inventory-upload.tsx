"use client";

import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import InventorySummary from "@/app/components/inventory-summary";
import {
  isNumericColumn,
  normalizeInventoryTable,
  parseCsv,
  type CsvTable,
} from "@/lib/csv";

type InventoryUploadProps = {
  initialTable: CsvTable;
  initialFileName: string;
};

export default function InventoryUpload({
  initialTable,
  initialFileName,
}: InventoryUploadProps) {
  const [table, setTable] = useState<CsvTable>(initialTable);
  const [fileName, setFileName] = useState(initialFileName);
  const [isSample, setIsSample] = useState(true);
  const [showSummary, setShowSummary] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function loadFile(file: File | undefined) {
    if (!file) {
      return;
    }

    setError(null);

    const isCsv =
      file.name.toLowerCase().endsWith(".csv") || file.type === "text/csv";

    if (!isCsv) {
      setError("That file isn't a CSV. Please choose a .csv file.");
      return;
    }

    setIsReading(true);

    try {
      const text = await file.text();
      const parsed = parseCsv(text);

      if (parsed.headers.length === 0) {
        setError("That CSV looks empty. Add a header row and try again.");
        return;
      }

      setTable(normalizeInventoryTable(parsed));
      setFileName(file.name);
      setIsSample(false);
      setShowSummary(false);
    } catch {
      setError("We couldn't read that file. Please try again.");
    } finally {
      setIsReading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    void loadFile(event.target.files?.[0]);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    void loadFile(event.dataTransfer.files?.[0]);
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsDragging(false);
    }
  }

  function resetTable() {
    setTable(initialTable);
    setFileName(initialFileName);
    setIsSample(true);
    setShowSummary(false);
    setError(null);
  }

  const rowCount = table.rows.length;

  return (
    <section className="w-full space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Inventory
          </h1>
          <p className="mt-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
            Upload a CSV to replace the table below. Columns follow{" "}
            <code className="rounded bg-zinc-200/70 px-1.5 py-0.5 font-mono text-[0.85em] text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
              inventory.csv
            </code>
            : Name, Quantity, Cost, Price, SKU, Sold.
          </p>
        </div>

        <span className="inline-flex w-fit items-center rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
          {rowCount} {rowCount === 1 ? "row" : "rows"}
        </span>
      </div>

      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
          isDragging
            ? "border-zinc-900 bg-zinc-100 dark:border-zinc-100 dark:bg-zinc-900"
            : "border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-950"
        }`}
      >
        <input
          ref={inputRef}
          id="inventory-csv"
          type="file"
          accept=".csv,text/csv"
          className="sr-only"
          onChange={handleInputChange}
        />

        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
          Drag and drop a CSV here
        </p>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          or pick a file from your computer
        </p>

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isReading}
          className="mt-1 inline-flex items-center justify-center rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {isReading ? "Reading…" : "Choose CSV file"}
        </button>

        <label htmlFor="inventory-csv" className="sr-only">
          Upload inventory CSV
        </label>
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        >
          {error}
        </p>
      ) : null}

      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
          <div className="flex items-center gap-2 text-sm">
            <span className="font-medium text-zinc-900 dark:text-zinc-100">
              {fileName}
            </span>
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
              {isSample ? "sample" : "uploaded"}
            </span>
          </div>

          {!isSample ? (
            <button
              type="button"
              onClick={resetTable}
              className="text-sm font-medium text-zinc-600 underline-offset-4 hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              Reset to {initialFileName}
            </button>
          ) : null}
        </div>

        {rowCount > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
                  {table.headers.map((header, index) => (
                    <th
                      key={`${header}-${index}`}
                      scope="col"
                      className={`whitespace-nowrap px-2 py-3 font-semibold text-zinc-700 sm:px-4 dark:text-zinc-200 ${
                        isNumericColumn(header) ? "text-left" : ""
                      }`}
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row, rowIndex) => (
                  <tr
                    key={rowIndex}
                    className="border-b border-zinc-100 last:border-0 hover:bg-zinc-50 dark:border-zinc-800/80 dark:hover:bg-zinc-900/60"
                  >
                    {table.headers.map((header, columnIndex) => {
                      const value = row[columnIndex] ?? "";

                      return (
                        <td
                          key={columnIndex}
                          className={`px-2 py-3 sm:px-4 ${
                            isNumericColumn(header)
                              ? "text-left tabular-nums"
                              : ""
                          } ${
                            columnIndex === 0
                              ? "font-medium text-zinc-900 dark:text-zinc-50"
                              : "text-zinc-600 dark:text-zinc-300"
                          }`}
                        >
                          {value !== "" ? (
                            value
                          ) : (
                            <span className="text-zinc-400 dark:text-zinc-600">
                              —
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-6 py-16 text-center">
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              No rows to display
            </p>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Upload a CSV with a header row to populate the table.
            </p>
          </div>
        )}
      </div>

      <InventorySummary
        table={table}
        generated={showSummary}
        onGenerate={() => setShowSummary(true)}
      />
    </section>
  );
}
