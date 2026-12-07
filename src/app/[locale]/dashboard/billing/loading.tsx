export default function BillingLoading() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 animate-pulse">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="h-8 w-52 rounded-lg bg-slate-200/80" />
          <div className="h-4 w-80 max-w-full rounded-lg bg-slate-200/60" />
        </div>
        <div className="h-10 w-52 rounded-xl bg-slate-300/70" />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-32 rounded-3xl border border-[#E2E8F0] bg-white p-6"
          />
        ))}
      </div>
      <div className="h-64 rounded-3xl border border-[#E2E8F0] bg-white p-6" />
    </div>
  );
}
