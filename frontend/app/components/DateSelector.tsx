import Link from "next/link"
import {
  formatDayLabel,
  formatSelectedDate,
  getDateKey,
  getWeekDates,
} from "@/app/lib/dates"

export function DateSelector({
  selectedDate,
  searchParams,
  countsByDate,
}: {
  selectedDate: Date
  searchParams: URLSearchParams
  countsByDate: Map<string, number>
}) {
  const selectedDateKey = getDateKey(selectedDate)
  const weekDates = getWeekDates(selectedDate)
  const selectedDateLabel = formatSelectedDate(selectedDate)

  function createDateHref(dateKey: string) {
    const params = new URLSearchParams(searchParams)
    params.set("date", dateKey)
    return `/todos?${params.toString()}`
  }

  function createMoveHref(amount: number) {
    const nextDate = new Date(selectedDate)
    nextDate.setDate(selectedDate.getDate() + amount)
    return createDateHref(getDateKey(nextDate))
  }

  return (
    <section aria-label="일간 Todo 날짜 선택">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          className="rounded-xl border border-[#e7defa] px-4 py-2 text-center text-sm font-semibold text-[#672be0] transition hover:bg-[#f3edff] focus:outline-none focus:ring-2 focus:ring-[#672be0]/30"
          href={createMoveHref(-1)}
        >
          이전 날짜
        </Link>
        <time
          className="text-center text-base font-bold text-[#302544]"
          dateTime={selectedDateKey}
        >
          {selectedDateLabel}
        </time>
        <Link
          className="rounded-xl border border-[#e7defa] px-4 py-2 text-center text-sm font-semibold text-[#672be0] transition hover:bg-[#f3edff] focus:outline-none focus:ring-2 focus:ring-[#672be0]/30"
          href={createMoveHref(1)}
        >
          다음 날짜
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-2">
        {weekDates.map((date) => {
          const dateKey = getDateKey(date)
          const isSelected = dateKey === selectedDateKey

          return (
            <Link
              className={[
                "min-h-16 rounded-2xl border px-2 py-3 text-center transition focus:outline-none focus:ring-2 focus:ring-[#672be0]/30",
                isSelected
                  ? "border-[#672be0] bg-[#672be0] text-white shadow-lg shadow-[#672be0]/25"
                  : "border-[#eee8f8] bg-[#fbfaff] text-[#6f647d] hover:border-[#cbb8f2]",
              ].join(" ")}
              key={dateKey}
              href={createDateHref(dateKey)}
              aria-current={isSelected ? "date" : undefined}
            >
              <span className="block text-xs font-semibold">
                {formatDayLabel(date)}
              </span>
              <span className="mt-1 block text-lg font-bold">
                {date.getDate()}
              </span>
              <span className="sr-only">
                등록된 Todo {countsByDate.get(dateKey) ?? 0}개
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
