export const INVENTORY_COLUMNS = [
  "Name",
  "Quantity",
  "Cost",
  "Price",
  "SKU",
  "Sold",
] as const;

export type InventoryColumn = (typeof INVENTORY_COLUMNS)[number];

export type CsvTable = {
  headers: string[];
  rows: string[][];
};

const NUMERIC_COLUMNS = new Set<string>([
  "quantity",
  "cost",
  "price",
  "sold",
]);

export function isNumericColumn(header: string): boolean {
  return NUMERIC_COLUMNS.has(header.trim().toLowerCase());
}

/**
 * Parses CSV text into a header row and data rows.
 *
 * Handles quoted fields, escaped quotes (""), commas inside quotes, CRLF/LF
 * line endings, a leading BOM, and blank lines.
 */
export function parseCsv(input: string): CsvTable {
  const text = input.replace(/^\uFEFF/, "");
  const records: string[][] = [];

  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  const pushRow = () => {
    row.push(field);
    records.push(row);
    row = [];
    field = "";
  };

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];

    if (inQuotes) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"' && field.length === 0) {
      inQuotes = true;
    } else if (char === '"') {
      field += char;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      pushRow();
    } else if (char === "\r") {
      // Treat a lone CR as a row break; CRLF is handled by the following LF.
      if (text[index + 1] !== "\n") {
        pushRow();
      }
    } else {
      field += char;
    }
  }

  if (field.length > 0 || row.length > 0) {
    pushRow();
  }

  const nonEmptyRecords = records.filter((record) =>
    record.some((cell) => cell.trim() !== ""),
  );

  const [headerRecord, ...dataRecords] = nonEmptyRecords;
  const headers = (headerRecord ?? []).map((header) => header.trim());

  return { headers, rows: dataRecords };
}

export type InventorySummaryRow = {
  name: string;
  sold: number;
  profit: number;
  unsold: number;
  unsoldCost: number;
};

export type InventorySummary = {
  rows: InventorySummaryRow[];
  totals: {
    sold: number;
    profit: number;
    unsold: number;
    unsoldCost: number;
  };
};

function findColumn(headers: string[], name: string): number {
  return headers.findIndex(
    (header) => header.trim().toLowerCase() === name.toLowerCase(),
  );
}

function parseNumericCell(value: string | undefined): number {
  if (!value) {
    return 0;
  }

  const cleaned = value.replace(/[$,\s]/g, "");
  const parsed = Number(cleaned);

  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Builds the profit and unsold-inventory summary for an inventory CSV.
 *
 * Profit = (Price - Cost) * Sold
 * Unsold = Quantity - Sold
 * Unsold cost = Cost * Unsold
 *
 * Returns null when the table is missing one of the required columns.
 */
export function buildInventorySummary(
  table: CsvTable,
): InventorySummary | null {
  const nameIndex = findColumn(table.headers, "Name");
  const quantityIndex = findColumn(table.headers, "Quantity");
  const costIndex = findColumn(table.headers, "Cost");
  const priceIndex = findColumn(table.headers, "Price");
  const soldIndex = findColumn(table.headers, "Sold");

  if (
    [nameIndex, quantityIndex, costIndex, priceIndex, soldIndex].some(
      (index) => index === -1,
    )
  ) {
    return null;
  }

  const rows = table.rows.map((row) => {
    const name = (row[nameIndex] ?? "").trim();
    const quantity = parseNumericCell(row[quantityIndex]);
    const cost = parseNumericCell(row[costIndex]);
    const price = parseNumericCell(row[priceIndex]);
    const sold = parseNumericCell(row[soldIndex]);

    return {
      name,
      sold,
      profit: (price - cost) * sold,
      unsold: quantity - sold,
      unsoldCost: cost * (quantity - sold),
    };
  });

  const totals = rows.reduce(
    (accumulator, row) => ({
      sold: accumulator.sold + row.sold,
      profit: accumulator.profit + row.profit,
      unsold: accumulator.unsold + row.unsold,
      unsoldCost: accumulator.unsoldCost + row.unsoldCost,
    }),
    { sold: 0, profit: 0, unsold: 0, unsoldCost: 0 },
  );

  return { rows, totals };
}

/**
 * When a CSV includes any of the inventory headers, align it to the canonical
 * inventory.csv column order so every uploaded file renders the same table.
 * Files with unrelated headers keep their own columns.
 */
export function normalizeInventoryTable(table: CsvTable): CsvTable {
  const canonicalIndexes = new Map<string, number>(
    INVENTORY_COLUMNS.map((column, index) => [column.toLowerCase(), index]),
  );

  const targetIndexes = table.headers.map((header) =>
    canonicalIndexes.get(header.trim().toLowerCase()),
  );

  if (!targetIndexes.some((index) => index !== undefined)) {
    return table;
  }

  const rows = table.rows.map((row) => {
    const normalizedRow = Array<string>(INVENTORY_COLUMNS.length).fill("");

    table.headers.forEach((_, columnIndex) => {
      const targetIndex = targetIndexes[columnIndex];
      if (targetIndex !== undefined) {
        normalizedRow[targetIndex] = row[columnIndex] ?? "";
      }
    });

    return normalizedRow;
  });

  return { headers: [...INVENTORY_COLUMNS], rows };
}
