import { z } from "zod";
import { isDay } from "@/utils/date";

export const ORDER_STATUSES = ["active", "pending", "fraud", "cancelled"] as const;
export const SERVICES = ["domain", "hosting", "digital", "email", "ssl"] as const;
export const PAYMENTS = ["mastercard", "visacard", "paypal", "wise", "madacard", "unpaid"] as const;

type ErrorKey = "nameMin" | "nameMax" | "required" | "amountInvalid" | "amountPositive" | "amountMax";

/** One source of truth for the form, the CSV import and the stored data. */
export const createOrderSchema = (t: (key: ErrorKey) => string = (key) => key) =>
  z.object({
    customerName: z.string().trim().min(2, t("nameMin")).max(60, t("nameMax")),
    service: z.enum(SERVICES, t("required")),
    date: z.string(t("required")).refine(isDay, t("required")),
    amount: z.number(t("amountInvalid")).positive(t("amountPositive")).max(1_000_000, t("amountMax")),
    payment: z.enum(PAYMENTS, t("required")),
    status: z.enum(ORDER_STATUSES, t("required")),
  });

export const orderSchema = createOrderSchema().extend({
  id: z.string().regex(/^\d{4,20}$/),
  createdAt: z.string(),
});

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type ServiceKey = (typeof SERVICES)[number];
export type PaymentKey = (typeof PAYMENTS)[number];
export type OrderValues = z.infer<ReturnType<typeof createOrderSchema>>;
export type Order = z.infer<typeof orderSchema>;
