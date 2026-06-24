import { redirect } from "next/navigation"
import { TodoForm } from "@/app/components/TodoForm"
import { getDateKey, parseDateKey } from "@/app/lib/dates"
import { createBackendTodo } from "@/app/lib/todos"

type NewTodoPageProps = {
  searchParams: Promise<{ date?: string }>
}

export default async function NewTodoPage({ searchParams }: NewTodoPageProps) {
  const { date } = await searchParams
  const dateKey = getDateKey(parseDateKey(date))

  async function createFromPage(formData: FormData) {
    "use server"

    const text = String(formData.get("text") ?? "").trim()
    const formDateKey = String(formData.get("dateKey") ?? "")

    if (!text || !formDateKey) {
      return
    }

    await createBackendTodo({ text, date_key: formDateKey })
    redirect(`/todos?date=${formDateKey}`)
  }

  return (
    <main className="min-h-svh bg-[#f7f5fb] px-4 py-6 text-[#171321] sm:px-6 lg:px-8">
      <section className="mx-auto flex min-h-[calc(100svh-48px)] w-full max-w-2xl flex-col justify-center">
        <div className="board-shell rounded-[28px] border border-[#e7defa] bg-white p-5 shadow-[0_24px_80px_rgba(50,31,96,0.12)] sm:p-8">
          <p className="text-sm font-semibold text-[#672be0]">Focus Board</p>
          <h1 className="mt-3 text-3xl font-bold text-[#171321]">
            Todo 새로 만들기
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#746b85]">
            선택한 날짜에 저장할 Todo를 입력하세요.
          </p>
          <div className="mt-6">
            <TodoForm
              action={createFromPage}
              dateKey={dateKey}
              submitLabel="생성"
            />
          </div>
        </div>
      </section>
    </main>
  )
}
