export default function DashboardLoading() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 animate-pulse">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="h-7 w-48 rounded-lg bg-slate-200/80" />
          <div className="h-4 w-72 rounded-lg bg-slate-200/60" />
        </div>
        <div className="flex gap-2.5">
          <div className="h-10 w-32 rounded-xl bg-slate-200/70" />
          <div className="h-10 w-36 rounded-xl bg-slate-300/70" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-32 rounded-2xl border border-[#E2E8F0] bg-white p-5"
          >
            <div className="h-3 w-24 rounded bg-slate-200/80" />
            <div className="mt-4 h-7 w-16 rounded bg-slate-200" />
            <div className="mt-3 h-3 w-32 rounded bg-slate-100" />
          </div>
        ))}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-52 rounded-2xl border border-[#E2E8F0] bg-white p-5"
          >
            <div className="flex justify-between">
              <div className="h-5 w-24 rounded-full bg-slate-200/70" />
              <div className="h-5 w-14 rounded-full bg-slate-100" />
            </div>
            <div className="mt-4 h-5 w-3/4 rounded bg-slate-200" />
            <div className="mt-2 h-3 w-1/2 rounded bg-slate-100" />
            <div className="mt-6 h-2 w-full rounded-full bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
