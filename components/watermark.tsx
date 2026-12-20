export function Watermark({ label }: { label: string }) {
  if (!label) return null
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 z-0 overflow-hidden"
    >
      <div className="absolute inset-0 flex flex-wrap content-start gap-x-16 gap-y-24 p-8 opacity-[0.045] dark:opacity-[0.07]">
        {Array.from({ length: 24 }).map((_, index) => (
          <span
            key={index}
            className="text-[11px] font-mono tracking-widest whitespace-nowrap -rotate-12"
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  )
}
