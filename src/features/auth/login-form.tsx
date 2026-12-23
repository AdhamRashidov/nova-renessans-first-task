"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/custom/button";
import { createLoginSchema, type LoginValues } from "./schema.auth";
import { useLogin } from "./useAuth";

/** Public on purpose: reviewers need a way in. */
const DEMO: LoginValues = { email: "admin@sadaxhost.com", password: "Admin123!" };

export function LoginForm({ redirectTo }: { redirectTo: string }) {
  const t = useTranslations("auth");
  const [visible, setVisible] = useState(false);
  const schema = useMemo(() => createLoginSchema(t), [t]);
  const form = useForm<LoginValues>({ resolver: zodResolver(schema), defaultValues: { email: "", password: "" } });
  const login = useLogin(redirectTo);
  // Stays busy after success, until the redirect replaces the page.
  const busy = login.isPending || login.isSuccess;
  const EyeIcon = visible ? EyeOff : Eye;

  return (
    <Form {...form}>
      <form noValidate method="post" onSubmit={form.handleSubmit((values) => login.mutate(values))} className="grid gap-4">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("email")}</FormLabel>
              <FormControl>
                <Input type="email" autoComplete="username" autoFocus className="h-10" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("password")}</FormLabel>
              <div className="relative">
                <FormControl>
                  <Input type={visible ? "text" : "password"} autoComplete="current-password" className="h-10 pr-11" {...field} />
                </FormControl>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="absolute top-1 right-1 text-muted-foreground"
                  aria-label={t(visible ? "hidePassword" : "showPassword")}
                  onClick={() => setVisible((value) => !value)}
                >
                  <EyeIcon />
                </Button>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" size="lg" disabled={busy} className="mt-1 w-full">
          {t(busy ? "submitting" : "submit")}
        </Button>
        <div className="flex items-center justify-between gap-3 rounded-md bg-primary-soft px-3.5 py-2.5 text-sm">
          <div className="min-w-0">
            <p className="font-medium">{t("demo")}</p>
            <p className="truncate text-muted-foreground">
              {DEMO.email} / {DEMO.password}
            </p>
          </div>
          <Button type="button" variant="link" size="inline" className="text-sm" onClick={() => form.reset(DEMO)}>
            {t("fill")}
          </Button>
        </div>
      </form>
    </Form>
  );
}
