import { notFound, redirect } from "next/navigation"
import { TodoForm } from "@/app/components/TodoForm"
import { fetchTodos, updateBackendTodo } from "@/app/lib/todos"

type EditTodoPageProps = {
  params: Promise<{ todoId: string }>
}

export default async function EditTodoPage({ params }: EditTodoPageProps) {
  const { todoId } = await params
  const numericTodoId = Number(todoId)

  if (!Number.isInteger(numericTodoId)) {
    notFound()
  }

  const todos = await fetchTodos({})
  const todo = todos.find((item) => item.id === numericTodoId)

  if (!todo) {
    notFound()
  }

  async function updateFromPage(formData: FormData) {
    "use server"

    const text = String(formData.get("text") ?? "").trim()
    const dateKey = String(formData.get("dateKey") ?? "")

    if (!text || !dateKey) {
      return
    }

    await updateBackendTodo(numericTodoId, { text, date_key: dateKey })
    redirect(`/todos?date=${dateKey}`)
  }

  return (
    <main className="min-h-svh bg-[#f7f5fb] px-4 py-6 text-[#171321] sm:px-6 lg:px-8">
      <section className="mx-auto flex min-h-[calc(100svh-48px)] w-full max-w-2xl flex-col justify-center">
        <div className="board-shell rounded-[28px] border border-[#e7defa] bg-white p-5 shadow-[0_24px_80px_rgba(50,31,96,0.12)] sm:p-8">
          <p className="text-sm font-semibold text-[#672be0]">Focus Board</p>
          <h1 className="mt-3 text-3xl font-bold text-[#171321]">
            Todo 수정하기
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#746b85]">
            내용을 고치면 FastAPI 서버의 SQLite 데이터도 함께 업데이트됩니다.
          </p>
          <div className="mt-6">
            <TodoForm
              action={updateFromPage}
              dateKey={todo.date_key}
              defaultText={todo.text}
              submitLabel="저장"
            />
          </div>
        </div>
      </section>
    </main>
  )
}
