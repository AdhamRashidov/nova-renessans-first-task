/**
 * Generates the seed data in `src/data`. Deterministic: same output on every run.
 *
 * The dashboard adds two sources together:
 *   1. daily-metrics.json: platform-wide daily totals, excluding the managed orders;
 *   2. orders.json: the orders managed on the Orders page (full CRUD).
 * The metrics are calibrated so that both together give the numbers of the design
 * for Mar 01 - Mar 30, 2024, while every CRUD action still moves the dashboard.
 */
import { randomBytes, scryptSync } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";

const OUT = new URL("../src/data/", import.meta.url);
const DAY = 86_400_000;
const START = "2022-01-01";
const END = "2024-04-30";
const CURRENT = ["2024-03-01", "2024-03-30"];
const PREVIOUS = ["2024-01-31", "2024-02-29"];
const SERVICES = ["domain", "hosting", "digital", "email", "ssl"];

let seed = 20240330;
const random = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const int = (min, max) => Math.floor(random() * (max - min + 1)) + min;
const pick = (list) => list[int(0, list.length - 1)];
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const shuffle = (list) => {
  for (let i = list.length - 1; i > 0; i--) {
    const j = int(0, i);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
};
const repeat = (counts) => Object.entries(counts).flatMap(([key, n]) => Array(n).fill(key));
const inRange = (date, [from, to]) => date >= from && date <= to;

/* ---------------------------------- orders --------------------------------- */

const DESIGN_ORDERS = [
  ["2012323467", "Muhammad Fateh", "domain", "2024-03-01", 1200, "mastercard", "active"],
  ["2012323500", "Anderson Jeck", "hosting", "2024-03-05", 4200, "visacard", "active"],
  ["2012323746", "Muhammad Huzaifah", "digital", "2024-03-08", 200, "paypal", "active"],
  ["2012323377", "Km Shahriar", "email", "2024-03-10", 700, "unpaid", "pending"],
  ["2012323998", "Saleh Madani", "domain", "2024-03-12", 300, "madacard", "pending"],
  ["2012323393", "Mustafa Sahan", "domain", "2024-03-15", 700, "mastercard", "cancelled"],
  ["2012323100", "Mukaram Mahbub", "hosting", "2024-03-20", 363, "unpaid", "cancelled"],
  ["2012323213", "Kazi Zaber Mahbub", "digital", "2024-03-25", 120, "madacard", "active"],
  // The design shows 31/03, which is outside its own Mar 01 - Mar 30 filter.
  ["2012323212", "Moris Jhon", "domain", "2024-03-30", 938, "wise", "active"],
  ["2012323934", "Donal Mark", "email", "2024-03-12", 1200, "paypal", "pending"],
];
const FIRST = ["Aisha", "Omar", "Daniel", "Sofia", "Yusuf", "Emma", "Bilal", "Laura", "Ibrahim", "Nadia", "Lucas", "Fatima", "Hassan", "Olivia", "Rashid", "Elena", "Tariq", "Grace", "Adam", "Leyla"];
const LAST = ["Rahman", "Carter", "Karimov", "Lopez", "Ahmed", "Novak", "Siddiq", "Bennett", "Hossain", "Moreau", "Yilmaz", "Clark", "Farooq", "Petrov"];
const PAID = ["mastercard", "visacard", "paypal", "wise", "madacard"];

const usedIds = new Set(DESIGN_ORDERS.map(([id]) => id));
const nextId = () => {
  let id;
  do id = `2012${int(310000, 322999)}`;
  while (usedIds.has(id));
  usedIds.add(id);
  return id;
};
const randomOrder = (service, status, [from, to]) => {
  const start = Date.parse(from);
  const unpaid = status === "cancelled" ? random() < 0.6 : status === "pending" && random() < 0.6;
  return {
    id: nextId(),
    customerName: `${pick(FIRST)} ${pick(LAST)}`,
    service,
    date: iso(start + int(0, (Date.parse(to) - start) / DAY) * DAY),
    amount: int(4, 60) * 5,
    payment: unpaid ? "unpaid" : pick(PAID),
    status,
  };
};
const batch = (services, statuses, range) => {
  const list = shuffle(repeat(services));
  return shuffle(repeat(statuses)).map((status, i) => randomOrder(list[i], status, range));
};

const rest = [
  ...batch({ domain: 30, hosting: 20, digital: 10, email: 4, ssl: 6 }, { active: 45, pending: 12, cancelled: 8, fraud: 5 }, CURRENT),
  ...batch({ domain: 24, hosting: 16, digital: 10, email: 5, ssl: 5 }, { active: 41, pending: 8, cancelled: 8, fraud: 3 }, ["2023-11-01", "2024-02-29"]),
].sort((a, b) => b.date.localeCompare(a.date));

const orders = [
  ...DESIGN_ORDERS.map(([id, customerName, service, date, amount, payment, status]) => ({ id, customerName, service, date, amount, payment, status })),
  ...rest,
].map((order, i) => ({ ...order, createdAt: new Date(Date.parse("2024-03-30T18:00:00Z") - i * 60_000).toISOString() }));

/* ------------------------------- daily metrics ------------------------------ */

const days = [];
for (let t = Date.parse(START); t <= Date.parse(END); t += DAY) days.push(iso(t));
const managed = (range) => orders.filter((order) => inRange(order.date, range));
const isRevenue = (o) => o.payment !== "unpaid" && (o.status === "active" || o.status === "pending");
const sum = (list) => list.reduce((a, b) => a + b, 0);

/** Splits an integer total into natural-looking daily integers. */
const spread = (total, size) => {
  const weights = Array.from({ length: size }, () => 0.6 + random() * 0.8);
  const all = sum(weights);
  let cumulative = 0;
  let given = 0;
  return weights.map((w) => {
    cumulative += w;
    const value = Math.round((cumulative / all) * total) - given;
    given += value;
    return value;
  });
};

/** Cumulative revenue curve traced from the design: [day of month, value]. */
const CURVE = [[1, 3700], [3.4, 6600], [5, 6500], [7.2, 9800], [9.3, 8500], [11.5, 12600], [14.7, 10300], [18, 16000], [20.5, 14500], [22.7, 20000], [26, 17000], [30, 24780]];
const curveAt = (x) => {
  const i = Math.max(1, CURVE.findIndex(([d]) => d >= x));
  const [[x0, y0], [x1, y1]] = [CURVE[i - 1], CURVE[i]];
  const t = (1 - Math.cos((Math.PI * (x - x0)) / (x1 - x0))) / 2;
  return Math.round(y0 + (y1 - y0) * t);
};

/** Metrics of a whole window such that metrics + managed orders === target. */
const calibrated = (range, target, netByDay) => {
  const dates = days.filter((d) => inRange(d, range));
  const own = managed(range);
  const net = netByDay ?? spread(target.revenue, dates.length);
  const columns = [
    spread(target.orders - own.length, dates.length),
    spread(target.clients - new Set(own.map((o) => o.customerName)).size, dates.length),
    net.map((value, i) => value - sum(own.filter((o) => o.date === dates[i] && isRevenue(o)).map((o) => o.amount))),
    spread(target.pending - own.filter((o) => o.status === "pending").length, dates.length),
    ...SERVICES.map((s, i) => spread(target.services[i] - own.filter((o) => o.service === s).length, dates.length)),
  ];
  return new Map(dates.map((date, i) => [date, columns.map((column) => column[i])]));
};

const march = Array.from({ length: 30 }, (_, i) => curveAt(i + 1) - (i ? curveAt(i) : 0));
const fixed = new Map([
  ...calibrated(CURRENT, { orders: 1248, clients: 892, revenue: 24780, pending: 47, services: [340, 220, 120, 60, 60] }, march),
  ...calibrated(PREVIOUS, { orders: 1109, clients: 824, revenue: 20929, pending: 50, services: [300, 205, 112, 58, 52] }),
]);

const rows = days.map((date, i) => {
  if (fixed.has(date)) return fixed.get(date);
  const growth = 0.45 + (0.5 * i) / days.length;
  const n = (base) => Math.max(0, Math.round(base * growth * (0.65 + random() * 0.7)));
  const refund = random() < 0.18;
  return [n(38), n(27), refund ? -n(500) : n(950), n(2), n(10), n(7), n(4), n(2), n(2)];
});

const write = (name, content) => writeFileSync(new URL(name, OUT), content);
write("orders.json", `[\n${orders.map((o) => `  ${JSON.stringify(o)}`).join(",\n")}\n]\n`);
write(
  "daily-metrics.json",
  `{\n  "start": "${START}",\n  "columns": ${JSON.stringify(["orders", "clients", "revenue", "pending", ...SERVICES])},\n  "rows": [\n${rows.map((r) => `    ${JSON.stringify(r)}`).join(",\n")}\n  ]\n}\n`,
);

if (!existsSync(new URL("users.json", OUT))) {
  const salt = randomBytes(16).toString("hex");
  const passwordHash = `${salt}:${scryptSync("Admin123!", salt, 64).toString("hex")}`;
  write("users.json", `${JSON.stringify([{ id: "usr_1", name: "Kazi Mahbub", email: "admin@sadaxhost.com", role: "admin", passwordHash }], null, 2)}\n`);
}
