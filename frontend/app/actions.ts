"use server"

import { revalidatePath } from "next/cache"
import {
  createBackendTodo,
  deleteBackendTodo,
  fetchTodos,
  TodoFilter,
  updateBackendTodo,
} from "./lib/todos"

export async function getTodos({
  filter = "all",
  search = "",
  dateKey,
}: {
  filter?: TodoFilter
  search?: string
  dateKey?: string
}) {
  return fetchTodos({ filter, search, dateKey })
}

export async function createTodo(formData: FormData) {
  const text = String(formData.get("text") ?? "").trim()
  const dateKey = String(formData.get("dateKey") ?? "")

  if (!text || !dateKey) {
    return
  }

  await createBackendTodo({ text, date_key: dateKey })
  revalidatePath("/todos")
}

export async function updateTodo(todoId: number, formData: FormData) {
  const text = String(formData.get("text") ?? "").trim()
  const dateKey = String(formData.get("dateKey") ?? "")

  if (!text || !dateKey) {
    return
  }

  await updateBackendTodo(todoId, { text, date_key: dateKey })
  revalidatePath("/todos")
}

export async function toggleTodo(todoId: number, completed: boolean) {
  await updateBackendTodo(todoId, { completed })
  revalidatePath("/todos")
}

export async function deleteTodo(todoId: number) {
  await deleteBackendTodo(todoId)
  revalidatePath("/todos")
}
