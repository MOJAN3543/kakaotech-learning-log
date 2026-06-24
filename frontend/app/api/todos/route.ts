import { NextRequest, NextResponse } from "next/server"
import {
  createBackendTodo,
  deleteBackendTodo,
  fetchTodos,
  updateBackendTodo,
} from "@/app/lib/todos"

function getTodoId(request: NextRequest) {
  const todoId = request.nextUrl.searchParams.get("id")
  return todoId ? Number(todoId) : NaN
}

export async function GET(request: NextRequest) {
  const filter = request.nextUrl.searchParams.get("filter")
  const search = request.nextUrl.searchParams.get("search") ?? ""
  const dateKey = request.nextUrl.searchParams.get("dateKey") ?? undefined

  const todos = await fetchTodos({
    filter: filter === "active" || filter === "completed" ? filter : "all",
    search,
    dateKey,
  })

  return NextResponse.json(todos)
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const todo = await createBackendTodo(body)

  return NextResponse.json(todo, { status: 201 })
}

export async function PUT(request: NextRequest) {
  const todoId = getTodoId(request)

  if (!Number.isInteger(todoId)) {
    return NextResponse.json({ message: "Todo id is required" }, { status: 400 })
  }

  const body = await request.json()
  const todo = await updateBackendTodo(todoId, body)

  return NextResponse.json(todo)
}

export async function DELETE(request: NextRequest) {
  const todoId = getTodoId(request)

  if (!Number.isInteger(todoId)) {
    return NextResponse.json({ message: "Todo id is required" }, { status: 400 })
  }

  await deleteBackendTodo(todoId)
  return new NextResponse(null, { status: 204 })
}
