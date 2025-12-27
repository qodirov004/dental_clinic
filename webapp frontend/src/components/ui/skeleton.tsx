import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div 
      className={cn(
        "relative overflow-hidden rounded-md bg-muted",
        "before:absolute before:inset-0 before:-translate-x-full",
        "before:animate-[shimmer_2s_infinite]",
        "before:bg-gradient-to-r before:from-transparent before:via-foreground/5 before:to-transparent",
        className
      )} 
      {...props} 
    />
  );
}

// Category Card Skeleton
function CategorySkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl bg-card shadow-card p-4">
      <div className="flex items-center gap-3">
        <Skeleton className="h-14 w-14 rounded-2xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-16" />
        </div>
        <Skeleton className="h-8 w-8 rounded-full" />
      </div>
    </div>
  );
}

// Product Card Skeleton
function ProductSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl bg-card shadow-card">
      <Skeleton className="h-28 w-full rounded-none" />
      <div className="p-3 space-y-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <div className="flex items-center justify-between pt-1">
          <div className="space-y-1">
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-3 w-14" />
          </div>
          <Skeleton className="h-11 w-11 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

// Product Detail Skeleton
function ProductDetailSkeleton() {
  return (
    <div className="min-h-screen bg-background pb-32">
      {/* Header */}
      <div className="p-4 flex justify-between">
        <Skeleton className="h-11 w-11 rounded-2xl" />
        <div className="flex gap-2">
          <Skeleton className="h-11 w-11 rounded-2xl" />
          <Skeleton className="h-11 w-11 rounded-2xl" />
        </div>
      </div>
      
      {/* Image */}
      <Skeleton className="h-72 w-full rounded-none" />
      
      {/* Content */}
      <div className="px-4 pt-6 space-y-4 -mt-8 rounded-t-[2.5rem] bg-background relative">
        <Skeleton className="h-7 w-28 rounded-full" />
        <Skeleton className="h-8 w-3/4" />
        <div className="flex gap-3">
          <Skeleton className="h-10 w-36" />
          <Skeleton className="h-6 w-24" />
        </div>
        <div className="space-y-2 pt-4">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
        <div className="grid grid-cols-3 gap-3 pt-4">
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

// Cart Item Skeleton
function CartItemSkeleton() {
  return (
    <div className="flex items-center gap-4 rounded-2xl bg-card p-4 shadow-card">
      <Skeleton className="h-16 w-16 rounded-xl" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-5 w-24" />
      </div>
      <div className="flex items-center gap-2">
        <Skeleton className="h-10 w-10 rounded-xl" />
        <Skeleton className="h-6 w-8" />
        <Skeleton className="h-10 w-10 rounded-xl" />
      </div>
    </div>
  );
}

// Search Result Skeleton
function SearchResultSkeleton() {
  return (
    <div className="flex items-center gap-4 p-4 rounded-2xl bg-card shadow-card">
      <Skeleton className="h-16 w-16 rounded-xl" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-3 w-20" />
      </div>
      <Skeleton className="h-10 w-10 rounded-xl" />
    </div>
  );
}

export { 
  Skeleton, 
  CategorySkeleton, 
  ProductSkeleton, 
  ProductDetailSkeleton, 
  CartItemSkeleton,
  SearchResultSkeleton 
};