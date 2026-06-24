"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { deleteTodo, toggleTodo } from "@/app/actions"

export function TodoItemActions({
  id,
  completed,
}: {
  id: number
  completed: boolean
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  return (
    <div className="grid grid-cols-3 gap-2 sm:flex">
      <button
        className="rounded-xl border border-[#e7defa] px-3 py-2 text-sm font-bold text-[#672be0] transition hover:bg-[#f3edff] focus:outline-none focus:ring-4 focus:ring-[#672be0]/10"
        type="button"
        onClick={() => router.push(`/todos/${id}`)}
      >
        수정
      </button>
      <button
        className="rounded-xl border border-[#dceee6] px-3 py-2 text-sm font-bold text-[#2f9364] transition hover:bg-[#f0faf6] focus:outline-none focus:ring-4 focus:ring-[#2f9364]/10 disabled:opacity-60"
        type="button"
        disabled={isPending}
        onClick={() => {
          startTransition(async () => {
            await toggleTodo(id, !completed)
          })
        }}
      >
        {completed ? "해제" : "완료"}
      </button>
      <button
        className="rounded-xl border border-[#f2d9df] px-3 py-2 text-sm font-bold text-[#c43d5a] transition hover:bg-[#fff4f7] focus:outline-none focus:ring-4 focus:ring-[#c43d5a]/10 disabled:opacity-60"
        type="button"
        disabled={isPending}
        onClick={() => {
          startTransition(async () => {
            await deleteTodo(id)
          })
        }}
      >
        삭제
      </button>
    </div>
  )
}
