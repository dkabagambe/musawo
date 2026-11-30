import { CardGridSkeleton } from "@/components/ui/LoadingSkeleton";

export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/4 mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-1/3 mb-6"></div>
      </div>
      <CardGridSkeleton count={6} />
    </div>
  );
}
