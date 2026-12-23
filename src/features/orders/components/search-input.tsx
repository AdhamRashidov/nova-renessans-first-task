"use client";

import { Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/custom/button";
import { useDebouncedCallback } from "@/hooks/use-debounced-callback";

export function SearchInput({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const t = useTranslations("orders");
  const [text, setText] = useState(value);
  const [synced, setSynced] = useState(value);
  const emit = useDebouncedCallback(onChange, 200);

  // The URL changed from outside (filters cleared, link opened): follow it.
  if (value !== synced) {
    setSynced(value);
    if (value !== text.trim()) setText(value);
  }

  const update = (next: string) => {
    setText(next);
    emit(next.trim());
  };

  return (
    <div className="relative w-full sm:w-[343px]">
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-[21px] -translate-y-1/2" strokeWidth={1.8} />
      <Input
        type="text"
        inputMode="search"
        enterKeyHint="search"
        value={text}
        aria-label={t("search")}
        placeholder={t("search")}
        onChange={(event) => update(event.target.value)}
        onKeyDown={(event) => event.key === "Escape" && update("")}
        className="h-10 border-border bg-card pr-10 pl-11 placeholder:text-placeholder md:text-[14.5px]"
      />
      {text && (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={t("clearSearch")}
          onClick={() => update("")}
          className="absolute top-1 right-1 text-muted-foreground"
        >
          <X />
        </Button>
      )}
    </div>
  );
}
