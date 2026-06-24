import Link from "next/link"
import { createTodo, getTodos } from "@/app/actions"
import { DateSelector } from "@/app/components/DateSelector"
import { SearchBox } from "@/app/components/SearchBox"
import { TodoItemActions } from "@/app/components/TodoItemActions"
import { TodoForm } from "@/app/components/TodoForm"
import { getDateKey, getWeekDates, parseDateKey } from "@/app/lib/dates"
import { TodoFilter } from "@/app/lib/todos"

const filters: { id: TodoFilter; label: string }[] = [
  { id: "all", label: "전체" },
  { id: "active", label: "진행 중" },
  { id: "completed", label: "완료" },
]

type TodosPageProps = {
  searchParams: Promise<{
    date?: string
    filter?: string
    search?: string
  }>
}

function createFilterHref(
  filter: TodoFilter,
  searchParams: URLSearchParams,
) {
  const params = new URLSearchParams(searchParams)

  if (filter === "all") {
    params.delete("filter")
  } else {
    params.set("filter", filter)
  }

  return `/todos?${params.toString()}`
}

export default async function TodosPage({ searchParams }: TodosPageProps) {
  const resolvedSearchParams = await searchParams
  const selectedDate = parseDateKey(resolvedSearchParams.date)
  const selectedDateKey = getDateKey(selectedDate)
  const selectedFilter =
    resolvedSearchParams.filter === "active" ||
    resolvedSearchParams.filter === "completed"
      ? resolvedSearchParams.filter
      : "all"
  const search = resolvedSearchParams.search ?? ""
  const params = new URLSearchParams()

  params.set("date", selectedDateKey)
  if (selectedFilter !== "all") {
    params.set("filter", selectedFilter)
  }
  if (search) {
    params.set("search", search)
  }

  const [visibleTodos, allSelectedDateTodos, allTodos] = await Promise.all([
    getTodos({ filter: selectedFilter, search, dateKey: selectedDateKey }),
    getTodos({ dateKey: selectedDateKey }),
    getTodos({}),
  ])

  const completedCount = allSelectedDateTodos.filter(
    (todo) => todo.completed,
  ).length
  const activeCount = allSelectedDateTodos.length - completedCount
  const weekKeys = new Set(getWeekDates(selectedDate).map(getDateKey))
  const countsByDate = new Map<string, number>()

  for (const todo of allTodos) {
    if (weekKeys.has(todo.date_key)) {
      countsByDate.set(todo.date_key, (countsByDate.get(todo.date_key) ?? 0) + 1)
    }
  }

  return (
    <main className="min-h-svh bg-[#f7f5fb] px-4 py-6 text-[#171321] sm:px-6 lg:px-8">
      <section className="mx-auto flex min-h-[calc(100svh-48px)] w-full max-w-4xl flex-col justify-center">
        <div className="board-shell overflow-hidden rounded-[28px] border border-[#e7defa] bg-white shadow-[0_24px_80px_rgba(50,31,96,0.12)]">
          <header className="border-b border-[#eee8f8] px-5 py-6 sm:px-8 sm:py-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-sm font-semibold text-[#672be0]">
                  Focus Board
                </p>
                <h1 className="mt-3 text-3xl font-bold tracking-normal text-[#171321] sm:text-5xl">
                  오늘의 Todo
                </h1>
                <p className="mt-3 max-w-xl text-sm leading-6 text-[#746b85] sm:text-base">
                  해야 할 일을 빠르게 추가하고, 필요한 순간 바로 수정하세요.
                </p>
              </div>

              <div className="grid grid-cols-3 overflow-hidden rounded-2xl border border-[#eee8f8] bg-[#fbfaff] text-center">
                <div className="px-4 py-3">
                  <p className="text-xs font-medium text-[#817790]">전체</p>
                  <p className="mt-1 text-2xl font-bold">
                    {allSelectedDateTodos.length}
                  </p>
                </div>
                <div className="border-x border-[#eee8f8] px-4 py-3">
                  <p className="text-xs font-medium text-[#817790]">진행</p>
                  <p className="mt-1 text-2xl font-bold text-[#672be0]">
                    {activeCount}
                  </p>
                </div>
                <div className="px-4 py-3">
                  <p className="text-xs font-medium text-[#817790]">완료</p>
                  <p className="mt-1 text-2xl font-bold text-[#2f9364]">
                    {completedCount}
                  </p>
                </div>
              </div>
            </div>
          </header>

          <div className="space-y-6 px-5 py-5 sm:px-8 sm:py-7">
            <DateSelector
              selectedDate={selectedDate}
              searchParams={params}
              countsByDate={countsByDate}
            />

            <TodoForm
              action={createTodo}
              dateKey={selectedDateKey}
              submitLabel="추가"
            />

            <div className="flex flex-col gap-3 border-b border-[#eee8f8] pb-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#231934]">Todo 목록</h2>
                <p className="mt-1 text-sm text-[#817790]">
                  {selectedFilter === "all"
                    ? "전체 Todo를 보고 있어요."
                    : selectedFilter === "active"
                      ? "아직 완료하지 않은 Todo만 보고 있어요."
                      : "완료된 Todo만 보고 있어요."}
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <SearchBox initialSearch={search} />
                <div className="grid grid-cols-3 rounded-xl bg-[#f1ebfb] p-1">
                  {filters.map((filter) => {
                    const isSelected = selectedFilter === filter.id

                    return (
                      <Link
                        className={[
                          "rounded-lg px-3 py-2 text-center text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-[#672be0]/30",
                          isSelected
                            ? "bg-white text-[#672be0] shadow-sm"
                            : "text-[#746b85] hover:text-[#3a2c50]",
                        ].join(" ")}
                        key={filter.id}
                        href={createFilterHref(filter.id, params)}
                        aria-current={isSelected ? "page" : undefined}
                      >
                        {filter.label}
                      </Link>
                    )
                  })}
                </div>
              </div>
            </div>

            <ul className="space-y-3" aria-label="Todo 목록">
              {visibleTodos.map((todo) => (
                <li
                  className={[
                    "rounded-2xl border bg-white p-4 shadow-sm transition",
                    todo.completed
                      ? "border-[#dceee6] bg-[#f7fcfa]"
                      : "border-[#eee8f8]",
                  ].join(" ")}
                  key={todo.id}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 flex-1 items-center gap-3 text-left">
                      <span
                        className={[
                          "grid size-6 shrink-0 place-items-center rounded-full border text-sm font-bold transition",
                          todo.completed
                            ? "border-[#2f9364] bg-[#2f9364] text-white"
                            : "border-[#cbb8f2] text-transparent",
                        ].join(" ")}
                        aria-hidden="true"
                      >
                        ✓
                      </span>
                      <span
                        className={[
                          "min-w-0 break-words text-base font-semibold leading-6",
                          todo.completed
                            ? "text-[#8c829a] line-through decoration-2"
                            : "text-[#231934]",
                        ].join(" ")}
                      >
                        {todo.text}
                      </span>
                    </div>

                    <TodoItemActions id={todo.id} completed={todo.completed} />
                  </div>
                </li>
              ))}
            </ul>

            {visibleTodos.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#d8c8f4] bg-[#fbfaff] px-5 py-10 text-center">
                <p className="text-base font-bold text-[#3a2c50]">
                  표시할 Todo가 없어요.
                </p>
                <p className="mt-2 text-sm text-[#817790]">
                  오늘 처리할 일을 하나 추가해보세요.
                </p>
              </div>
            ) : null}

            <div className="flex justify-end">
              <Link
                className="text-sm font-bold text-[#672be0] underline-offset-4 hover:underline"
                href={`/todos/new?date=${selectedDateKey}`}
              >
                별도 생성 페이지 열기
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
