import { Card } from '../ui'

export function CalendarSkeleton() {
  return (
    <Card
      className="!p-0 overflow-hidden animate-pulse"
      aria-busy="true"
      aria-label="Kalendar yuklanmoqda"
    >
      {/* Desktop oy to'ri */}
      <div className="hidden md:block">
        <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-700 bg-[#F3F2F7]/70 dark:bg-slate-900/50">
          {Array.from({ length: 7 }).map((_, idx) => (
            <div key={idx} className="py-3 px-3 flex justify-center">
              <div className="h-3.5 w-8 rounded bg-slate-200 dark:bg-slate-700" />
            </div>
          ))}
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-700">
          {Array.from({ length: 5 }).map((_, weekIdx) => (
            <div
              key={weekIdx}
              className="grid grid-cols-7 min-h-[126px] divide-x divide-slate-200 dark:divide-slate-700"
            >
              {Array.from({ length: 7 }).map((__, dayIdx) => (
                <div key={dayIdx} className="p-2.5 space-y-2">
                  <div className="h-6 w-6 rounded-full bg-slate-200/80 dark:bg-slate-700/70" />
                  {(weekIdx + dayIdx) % 3 === 0 && (
                    <div className="h-5 w-full rounded-md bg-[#00B074]/15 dark:bg-[#00B074]/20" />
                  )}
                  {(weekIdx + dayIdx) % 4 === 1 && (
                    <div className="h-5 w-4/5 rounded-md bg-[#2D9CDB]/15 dark:bg-[#2D9CDB]/20" />
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Mobil ko'rinish (375px) */}
      <div className="md:hidden p-4 space-y-4">
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 7 }).map((_, idx) => (
            <div key={idx} className="h-3 rounded bg-slate-200 dark:bg-slate-700" />
          ))}
          {Array.from({ length: 35 }).map((_, idx) => (
            <div key={idx} className="h-10 rounded-xl bg-slate-100 dark:bg-slate-700/60" />
          ))}
        </div>
        <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-700">
          <div className="h-4 w-36 rounded bg-slate-200 dark:bg-slate-700" />
          <div className="h-16 rounded-xl bg-slate-100 dark:bg-slate-700/60" />
          <div className="h-16 rounded-xl bg-slate-100 dark:bg-slate-700/60" />
        </div>
      </div>
    </Card>
  )
}
