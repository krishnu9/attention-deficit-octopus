import { Below, Sheet, Skeleton } from "@/components/ui";

export default function Loading() {
  return (
    <div aria-busy="true">
      <Sheet>
        <div className="h-28" />
      </Sheet>
      <Below>
        <Skeleton className="h-44 w-full" />
      </Below>
    </div>
  );
}
