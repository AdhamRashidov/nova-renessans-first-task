"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { useForm, type Control } from "react-hook-form";
import { toast } from "sonner";
import { DatePicker } from "@/components/common/date-picker";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/custom/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/custom/dialog";
import { toDay } from "@/utils/date";
import { createOrderSchema, ORDER_STATUSES, PAYMENTS, SERVICES, type Order, type OrderValues } from "../schema.orders";
import { useCreateOrder, useUpdateOrder } from "../useOrders";
import type { OverlayProps } from "./overlay-props";

interface SelectFieldProps {
  control: Control<OrderValues>;
  name: "service" | "payment" | "status";
  label: string;
  placeholder?: string;
  options: { value: string; label: string }[];
}

function SelectField({ control, name, label, placeholder, options }: SelectFieldProps) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <Select value={field.value ?? ""} onValueChange={field.onChange}>
            <FormControl>
              <SelectTrigger ref={field.ref} onBlur={field.onBlur} className="w-full data-[size=default]:h-10">
                <SelectValue placeholder={placeholder} />
              </SelectTrigger>
            </FormControl>
            <SelectContent position="popper">
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

interface OrderFormDialogProps extends OverlayProps {
  /** Edits this order; creates a new one when omitted. */
  order?: Order;
  defaultDate?: string;
  isVisible: (order: Order) => boolean;
  onShow: (id: string) => void;
}

export function OrderFormDialog({ order, defaultDate, isVisible, onShow, ...overlay }: OrderFormDialogProps) {
  const t = useTranslations();
  const tErrors = useTranslations("orders.errors");
  const schema = useMemo(() => createOrderSchema(tErrors), [tErrors]);
  const form = useForm<OrderValues>({
    resolver: zodResolver(schema),
    defaultValues: order ?? {
      customerName: "",
      date: defaultDate ?? toDay(new Date()),
      payment: "unpaid",
      status: "pending",
    },
  });

  const update = useUpdateOrder();
  const create = useCreateOrder((created) => {
    const hidden = !isVisible(created);
    toast.success(t("orders.toast.created", { id: created.id }), {
      description: hidden ? t("orders.toast.hidden") : undefined,
      action: hidden ? { label: t("orders.toast.show"), onClick: () => onShow(created.id) } : undefined,
    });
  });

  const submit = (values: OrderValues) => {
    if (order) update.mutate({ id: order.id, values });
    else create.mutate(values);
    overlay.onOpenChange(false);
  };

  return (
    <Dialog {...overlay}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto bg-popover sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle className="text-xl">{t(order ? "orders.editTitle" : "orders.createTitle")}</DialogTitle>
          <DialogDescription>{order ? t("orders.editHint", { id: order.id }) : t("orders.createHint")}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form noValidate onSubmit={form.handleSubmit(submit)} className="grid gap-5">
            <div className="grid items-start gap-x-4 gap-y-5 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="customerName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("orders.columns.customerName")}</FormLabel>
                    <FormControl>
                      <Input className="h-10" autoComplete="off" placeholder={t("orders.customerPlaceholder")} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <SelectField
                control={form.control}
                name="service"
                label={t("orders.columns.service")}
                placeholder={t("orders.errors.required")}
                options={SERVICES.map((value) => ({ value, label: t(`service.${value}`) }))}
              />
              <FormField
                control={form.control}
                name="date"
                render={({ field: { value, onChange, onBlur, ref } }) => (
                  <FormItem>
                    <FormLabel>{t("orders.columns.date")}</FormLabel>
                    <FormControl>
                      <DatePicker ref={ref} value={value} onChange={onChange} onBlur={onBlur} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="amount"
                render={({ field: { value, onChange, ...field } }) => (
                  <FormItem>
                    <FormLabel>{t("orders.columns.amount")}, $</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="any"
                        placeholder="0.00"
                        className="h-10"
                        value={Number.isFinite(value) ? value : ""}
                        onChange={(event) => onChange(event.target.valueAsNumber)}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <SelectField
                control={form.control}
                name="payment"
                label={t("orders.columns.payment")}
                options={PAYMENTS.map((value) => ({ value, label: t(`payment.${value}`) }))}
              />
              <SelectField
                control={form.control}
                name="status"
                label={t("orders.columns.status")}
                options={ORDER_STATUSES.map((value) => ({ value, label: t(`status.${value}`) }))}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => overlay.onOpenChange(false)}>
                {t("common.cancel")}
              </Button>
              <Button type="submit">{t(order ? "common.save" : "orders.create")}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
