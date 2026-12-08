import { readFileSync } from "node:fs";
import path from "node:path";
import InventoryUpload from "@/app/components/inventory-upload";
import { INVENTORY_COLUMNS, parseCsv, type CsvTable } from "@/lib/csv";

const INVENTORY_FILE = "inventory.csv";

function loadInitialTable(): CsvTable {
  try {
    const csvPath = path.join(process.cwd(), INVENTORY_FILE);
    const csv = readFileSync(csvPath, "utf8");
    const table = parseCsv(csv);

    if (table.headers.length > 0) {
      return table;
    }
  } catch {
    // Fall back to an empty table if the sample file is unavailable.
  }

  return { headers: [...INVENTORY_COLUMNS], rows: [] };
}

export default function Home() {
  const initialTable = loadInitialTable();

  return (
    <div className="flex min-h-full flex-1 flex-col bg-zinc-50 font-sans dark:bg-black">
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 py-12 sm:px-10">
        <InventoryUpload
          initialTable={initialTable}
          initialFileName={INVENTORY_FILE}
        />
      </main>
    </div>
  );
}
