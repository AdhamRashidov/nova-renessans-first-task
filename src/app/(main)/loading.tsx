import { Skeleton } from "@/components/ui/skeleton";

/** Shown at once on navigation if the page was not prefetched yet. */
export default function Loading() {
  return (
    <div aria-busy className="grid gap-6">
      <Skeleton className="h-16 w-64" />
      <Skeleton className="h-36" />
      <Skeleton className="h-80" />
    </div>
  );
}
