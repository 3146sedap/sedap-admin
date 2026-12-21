import { Card } from '../ui/Card'
import { WEEKDAYS_SHORT } from '../../lib/calendarUtils'

export function CalendarSkeleton() {
  return (
    <Card className="overflow-hidden animate-pulse" aria-label="Kalendar yuklanmoqda">
      {/* Desktop skeleton */}
      <div className="hidden md:block">
        <div className="grid grid-cols-7 border-b border-[#EBEAF2] dark:border-[#2C3042] bg-[#FAF9FC] dark:bg-[#1A1D2B]">
          {WEEKDAYS_SHORT.map((day) => (
            <div key={day} className="px-3 py-3 text-center">
              <div className="h-3.5 w-8 mx-auto rounded bg-[#E6E5EE] dark:bg-[#2F3347]" />
            </div>
          ))}
        </div>
        <div className="divide-y divide-[#EBEAF2] dark:divide-[#2C3042]">
          {Array.from({ length: 5 }).map((_, weekIdx) => (
            <div
              key={weekIdx}
              className="grid grid-cols-7 divide-x divide-[#EBEAF2] dark:divide-[#2C3042]"
            >
              {Array.from({ length: 7 }).map((__, dayIdx) => (
                <div key={dayIdx} className="h-28 p-2.5 space-y-2">
                  <div className="h-6 w-6 rounded-full bg-[#ECEBF3] dark:bg-[#2D3145]" />
                  {(weekIdx + dayIdx) % 3 === 0 && (
                    <div className="h-5 w-full rounded-md bg-[#E6F7F1] dark:bg-[#00B074]/15" />
                  )}
                  {(weekIdx + dayIdx) % 4 === 1 && (
                    <div className="h-5 w-4/5 rounded-md bg-[#E5F2FB] dark:bg-[#2D9CDB]/15" />
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Mobile (375px) skeleton */}
      <div className="md:hidden p-4 space-y-4">
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 35 }).map((_, idx) => (
            <div key={idx} className="h-9 rounded-xl bg-[#ECEBF3] dark:bg-[#2D3145]" />
          ))}
        </div>
        <div className="pt-2 space-y-3 border-t border-[#EBEAF2] dark:border-[#2C3042]">
          <div className="h-4 w-40 rounded bg-[#E6E5EE] dark:bg-[#2F3347]" />
          <div className="h-16 w-full rounded-xl bg-[#F3F2F7] dark:bg-[#25293A]" />
          <div className="h-16 w-full rounded-xl bg-[#F3F2F7] dark:bg-[#25293A]" />
        </div>
      </div>
    </Card>
  )
}
