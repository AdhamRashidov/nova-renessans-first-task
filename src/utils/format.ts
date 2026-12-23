const number = new Intl.NumberFormat("en-US");
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const percent = new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export const formatNumber = (value: number) => number.format(value);

/** $24,780.00 */
export const formatMoney = (value: number) => money.format(value);

/** $1200.00: table amounts have no thousands separator in the design. */
export const formatAmount = (value: number) => `$${value.toFixed(2)}`;

/** 42.5% */
export const formatPercent = (value: number) => `${percent.format(value)}%`;

/** +12.5% or −6.1% with a real minus sign */
export const formatDelta = (value: number) => `${value < 0 ? "−" : "+"}${formatPercent(Math.abs(value))}`;

/** 25K */
export const formatCompact = (value: number) => compact.format(value);
