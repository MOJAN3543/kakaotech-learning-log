export function getDateKey(date: Date) {
  const year = date.getFullYear()
  const month = `${date.getMonth() + 1}`.padStart(2, "0")
  const day = `${date.getDate()}`.padStart(2, "0")

  return `${year}-${month}-${day}`
}

export function parseDateKey(dateKey: string | undefined) {
  if (!dateKey) {
    return new Date()
  }

  const [year, month, day] = dateKey.split("-").map(Number)

  if (!year || !month || !day) {
    return new Date()
  }

  return new Date(year, month - 1, day)
}

export function getWeekDates(date: Date) {
  const startDate = new Date(date)
  const day = startDate.getDay()
  const mondayOffset = day === 0 ? -6 : 1 - day

  startDate.setDate(startDate.getDate() + mondayOffset)

  return Array.from({ length: 7 }, (_, index) => {
    const weekDate = new Date(startDate)
    weekDate.setDate(startDate.getDate() + index)
    return weekDate
  })
}

export function formatSelectedDate(date: Date) {
  return new Intl.DateTimeFormat("ko-KR", {
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(date)
}

export function formatDayLabel(date: Date) {
  return new Intl.DateTimeFormat("ko-KR", {
    weekday: "short",
  }).format(date)
}
