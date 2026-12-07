export default function TemplatesLoading() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 animate-pulse">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="h-8 w-52 rounded-lg bg-slate-200/80" />
          <div className="h-4 w-80 max-w-full rounded-lg bg-slate-200/60" />
        </div>
        <div className="h-10 w-72 rounded-2xl bg-white border border-[#E2E8F0]" />
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-80 rounded-3xl border border-[#E2E8F0] bg-white p-5"
          />
        ))}
      </div>
    </div>
  );
}
