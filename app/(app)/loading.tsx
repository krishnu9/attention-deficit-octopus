import { Below, Stage, Skeleton } from "@/components/ui";

export default function Loading() {
  return (
    <div aria-busy="true">
      <Stage>
        <div className="h-28" />
      </Stage>
      <Below>
        <Skeleton className="h-44 w-full" />
      </Below>
    </div>
  );
}
