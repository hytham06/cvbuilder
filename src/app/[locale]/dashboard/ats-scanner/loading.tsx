export default function AtsScannerLoading() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-6 w-36 rounded-full bg-blue-100/70" />
        <div className="h-8 w-64 rounded-lg bg-slate-200/80" />
        <div className="h-4 w-96 max-w-full rounded-lg bg-slate-200/60" />
      </div>
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 h-[420px] rounded-3xl border border-[#E2E8F0] bg-white p-6" />
        <div className="lg:col-span-6 h-[420px] rounded-3xl border border-[#E2E8F0] bg-white p-6" />
      </div>
    </div>
  );
}
