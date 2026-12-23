import { parseCsv, toCsv } from "@/utils/csv";
import { downloadFile } from "@/utils/download";
import type { OrderDraft } from "./orders.service";
import { orderSchema, type Order } from "./schema.orders";

export const CSV_COLUMNS = ["id", "customerName", "service", "date", "amount", "payment", "status"] as const;
export type CsvColumn = (typeof CSV_COLUMNS)[number];

export const MAX_FILE_SIZE = 1024 * 1024;
const MAX_ROWS = 1000;

const draftSchema = orderSchema.omit({ createdAt: true }).partial({ id: true });

const toFile = (orders: Pick<Order, CsvColumn>[]) =>
  `\uFEFF${toCsv([[...CSV_COLUMNS], ...orders.map((order) => CSV_COLUMNS.map((column) => order[column]))])}`;

export function exportOrders(orders: Order[], format: "csv" | "json") {
  const name = `orders-${new Date().toISOString().slice(0, 10)}.${format}`;
  if (format === "csv") downloadFile(name, toFile(orders), "text/csv;charset=utf-8");
  else downloadFile(name, JSON.stringify(orders, null, 2), "application/json");
}

export const downloadTemplate = () =>
  downloadFile(
    "orders-template.csv",
    toFile([
      { id: "", customerName: "Muhammad Fateh", service: "domain", date: "2024-03-15", amount: 120, payment: "paypal", status: "active" },
    ]),
    "text/csv;charset=utf-8",
  );

export type ImportResult =
  | { ok: false; error: "empty" | "tooMany" }
  | { ok: false; error: "badColumns"; columns: string }
  | { ok: true; drafts: OrderDraft[]; issues: { row: number; field: CsvColumn }[] };

export function readOrdersCsv(text: string): ImportResult {
  const [header, ...rows] = parseCsv(text);
  if (!header || !rows.length) return { ok: false, error: "empty" };
  if (rows.length > MAX_ROWS) return { ok: false, error: "tooMany" };

  const missing = CSV_COLUMNS.filter((column) => column !== "id" && !header.includes(column));
  if (missing.length) return { ok: false, error: "badColumns", columns: missing.join(", ") };

  const drafts: OrderDraft[] = [];
  const issues: { row: number; field: CsvColumn }[] = [];

  rows.forEach((cells, index) => {
    const cell = (column: CsvColumn) => cells[header.indexOf(column)] ?? "";
    const parsed = draftSchema.safeParse({
      ...Object.fromEntries(CSV_COLUMNS.map((column) => [column, cell(column)])),
      id: cell("id") || undefined,
      amount: cell("amount") === "" ? NaN : Number(cell("amount")),
    });
    if (parsed.success) drafts.push(parsed.data);
    else issues.push({ row: index + 2, field: parsed.error.issues[0].path[0] as CsvColumn });
  });

  return { ok: true, drafts, issues };
}
