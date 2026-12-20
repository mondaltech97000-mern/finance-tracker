function Bone({ className = "" }) {
  return <div className={`animate-pulse rounded-xl bg-muted ${className}`} />;
}

export default function DashboardLoading() {
  return (
    <div
      className="min-h-screen space-y-7 bg-background p-4 sm:p-6 lg:p-8"
      aria-busy="true"
      aria-label="Loading"
    >
      {/* Page heading */}
      <div className="space-y-3">
        <Bone className="h-4 w-40 rounded-full" />
        <Bone className="h-8 w-72 max-w-full" />
        <Bone className="h-4 w-96 max-w-full" />
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="rounded-2xl border border-border bg-card p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <Bone className="h-11 w-11" />
              <Bone className="h-3 w-14 rounded-full" />
            </div>
            <Bone className="mt-5 h-4 w-28" />
            <Bone className="mt-3 h-7 w-36" />
            <Bone className="mt-3 h-3 w-24" />
          </div>
        ))}
      </div>

      {/* Chart + donut */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm xl:col-span-2">
          <Bone className="h-5 w-56" />
          <Bone className="mt-2 h-3 w-72 max-w-full" />
          <div className="mt-8 flex h-64 items-end gap-4">
            {[45, 70, 35, 85, 55, 65, 30].map((height, index) => (
              <Bone
                key={index}
                className="flex-1 rounded-b-none rounded-t-lg"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <Bone className="h-5 w-40" />
          <Bone className="mt-2 h-3 w-48" />
          <div className="my-7 flex justify-center">
            <div className="h-44 w-44 animate-pulse rounded-full bg-muted" />
          </div>
          <div className="space-y-3">
            {[1, 2, 3].map((item) => (
              <Bone key={item} className="h-4 w-full" />
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-border bg-card shadow-sm">
        <div className="border-b border-border p-6">
          <Bone className="h-5 w-48" />
        </div>
        <div className="space-y-4 p-6">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="flex items-center gap-4">
              <Bone className="h-9 w-9" />
              <Bone className="h-4 flex-1" />
              <Bone className="h-4 w-24" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}