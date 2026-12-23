import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center rounded-sm font-medium whitespace-nowrap transition-colors",
  {
    variants: {
      variant: {
        active: "bg-success-soft text-success-text",
        pending: "bg-warning-soft text-warning-text",
        cancelled: "bg-danger-soft text-danger-text",
        fraud: "bg-info-soft text-info-text",
        muted: "bg-muted text-foreground",
        primary: "bg-primary-soft text-link",
      },
      size: {
        default: "h-[27px] px-3.5 text-[14.5px]",
        sm: "h-6 px-4 text-sm",
        count: "h-[19px] min-w-6 rounded-[7px] px-1.5 text-xs tabular",
      },
    },
    defaultVariants: {
      variant: "muted",
      size: "default",
    },
  }
)

function Badge({
  className,
  variant = "muted",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
