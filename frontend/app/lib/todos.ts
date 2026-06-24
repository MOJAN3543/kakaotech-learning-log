import axios from "axios"

export type TodoFilter = "all" | "active" | "completed"

export type Todo = {
  id: number
  text: string
  completed: boolean
  date_key: string
}

export type TodoQuery = {
  filter?: TodoFilter
  search?: string
  dateKey?: string
}

export type TodoInput = {
  text: string
  completed?: boolean
  date_key: string
}

const backendUrl = process.env.BACKEND_URL ?? "http://localhost:8000"

export function createTodoParams(query: TodoQuery = {}) {
  const params = new URLSearchParams()

  if (query.filter && query.filter !== "all") {
    params.set("filter", query.filter)
  }

  if (query.search) {
    params.set("search", query.search)
  }

  if (query.dateKey) {
    params.set("date_key", query.dateKey)
  }

  return params
}

export async function fetchTodos(query: TodoQuery = {}) {
  const params = createTodoParams(query)
  const response = await axios.get<Todo[]>(`${backendUrl}/todos`, { params })
  return response.data
}

export async function createBackendTodo(input: TodoInput) {
  const response = await axios.post<Todo>(`${backendUrl}/todos`, input)
  return response.data
}

export async function updateBackendTodo(
  todoId: number,
  input: Partial<TodoInput>,
) {
  const response = await axios.put<Todo>(`${backendUrl}/todos/${todoId}`, input)
  return response.data
}

export async function deleteBackendTodo(todoId: number) {
  await axios.delete(`${backendUrl}/todos/${todoId}`)
}
