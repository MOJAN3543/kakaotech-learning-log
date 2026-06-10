import { useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'productivity-todos'

const filters = [
  { id: 'all', label: '전체' },
  { id: 'active', label: '진행 중' },
  { id: 'completed', label: '완료' },
]

function getDateKey(date) {
  const year = date.getFullYear()
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')

  return `${year}-${month}-${day}`
}

function getWeekDates(date) {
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

function formatSelectedDate(date) {
  return new Intl.DateTimeFormat('ko-KR', {
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  }).format(date)
}

function formatDayLabel(date) {
  return new Intl.DateTimeFormat('ko-KR', {
    weekday: 'short',
  }).format(date)
}

function loadSavedTodos() {
  const savedTodos = localStorage.getItem(STORAGE_KEY)

  if (!savedTodos) {
    return []
  }

  try {
    const parsedTodos = JSON.parse(savedTodos)

    if (!Array.isArray(parsedTodos)) {
      return []
    }

    return parsedTodos
      .filter((todo) => todo.id && todo.text && todo.dateKey)
      .map((todo) => ({
        id: todo.id,
        text: todo.text,
        draftText: todo.text,
        completed: Boolean(todo.completed),
        isEditing: false,
        dateKey: todo.dateKey,
      }))
  } catch {
    return []
  }
}

function App() {
  const [todos, setTodos] = useState(loadSavedTodos)
  const [todoInput, setTodoInput] = useState('')
  const [message, setMessage] = useState('')
  const [selectedDate, setSelectedDate] = useState(() => new Date())
  const [selectedFilter, setSelectedFilter] = useState('all')

  const selectedDateKey = getDateKey(selectedDate)
  const weekDates = useMemo(() => getWeekDates(selectedDate), [selectedDate])
  const selectedDateLabel = formatSelectedDate(selectedDate)

  const todosForSelectedDate = todos.filter(
    (todo) => todo.dateKey === selectedDateKey,
  )

  const visibleTodos = todosForSelectedDate.filter((todo) => {
    if (selectedFilter === 'active') {
      return !todo.completed
    }

    if (selectedFilter === 'completed') {
      return todo.completed
    }

    return true
  })

  const completedCount = todosForSelectedDate.filter(
    (todo) => todo.completed,
  ).length
  const activeCount = todosForSelectedDate.length - completedCount

  useEffect(() => {
    const todosToSave = todos.map(({ id, text, completed, dateKey }) => ({
      id,
      text,
      completed,
      dateKey,
    }))

    localStorage.setItem(STORAGE_KEY, JSON.stringify(todosToSave))
  }, [todos])

  const handleAddTodo = (event) => {
    event.preventDefault()

    const text = todoInput.trim()

    if (!text) {
      setMessage('Todo 내용을 입력한 뒤 추가해주세요.')
      return
    }

    setTodos((currentTodos) => [
      {
        id: crypto.randomUUID(),
        text,
        draftText: text,
        completed: false,
        isEditing: false,
        dateKey: selectedDateKey,
      },
      ...currentTodos,
    ])
    setTodoInput('')
    setMessage('새 Todo가 추가됐어요.')
  }

  const handleSelectDate = (date) => {
    setSelectedDate(date)
    setMessage('')
  }

  const handleMoveDate = (amount) => {
    setSelectedDate((currentDate) => {
      const nextDate = new Date(currentDate)
      nextDate.setDate(currentDate.getDate() + amount)
      return nextDate
    })
    setMessage('')
  }

  const handleStartEdit = (todoId) => {
    setTodos((currentTodos) =>
      currentTodos.map((todo) => ({
        ...todo,
        isEditing: todo.id === todoId,
        draftText: todo.id === todoId ? todo.text : todo.draftText,
      })),
    )
    setMessage('')
  }

  const handleChangeDraft = (todoId, value) => {
    setTodos((currentTodos) =>
      currentTodos.map((todo) =>
        todo.id === todoId ? { ...todo, draftText: value } : todo,
      ),
    )
  }

  const handleSaveEdit = (todoId) => {
    const targetTodo = todos.find((todo) => todo.id === todoId)
    const nextText = targetTodo?.draftText.trim()

    if (!nextText) {
      setMessage('수정할 Todo 내용을 입력해주세요.')
      return
    }

    setTodos((currentTodos) =>
      currentTodos.map((todo) =>
        todo.id === todoId
          ? { ...todo, text: nextText, draftText: nextText, isEditing: false }
          : todo,
      ),
    )
    setMessage('Todo가 수정됐어요.')
  }

  const handleCancelEdit = (todoId) => {
    setTodos((currentTodos) =>
      currentTodos.map((todo) =>
        todo.id === todoId
          ? { ...todo, draftText: todo.text, isEditing: false }
          : todo,
      ),
    )
    setMessage('')
  }

  const handleToggleComplete = (todoId) => {
    setTodos((currentTodos) =>
      currentTodos.map((todo) =>
        todo.id === todoId
          ? { ...todo, completed: !todo.completed, isEditing: false }
          : todo,
      ),
    )
    setMessage('')
  }

  const handleDeleteTodo = (todoId) => {
    setTodos((currentTodos) =>
      currentTodos.filter((todo) => todo.id !== todoId),
    )
    setMessage('Todo가 삭제됐어요.')
  }

  return (
    <main className="min-h-svh bg-[#f7f5fb] px-4 py-6 text-[#171321] sm:px-6 lg:px-8">
      <section className="mx-auto flex min-h-[calc(100svh-48px)] w-full max-w-4xl flex-col justify-center">
        <div className="overflow-hidden rounded-[28px] border border-[#e7defa] bg-white shadow-[0_24px_80px_rgba(50,31,96,0.12)]">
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
                    {todosForSelectedDate.length}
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
            <section aria-label="일간 Todo 날짜 선택">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  className="rounded-xl border border-[#e7defa] px-4 py-2 text-sm font-semibold text-[#672be0] transition hover:bg-[#f3edff] focus:outline-none focus:ring-2 focus:ring-[#672be0]/30"
                  type="button"
                  onClick={() => handleMoveDate(-1)}
                >
                  이전 날짜
                </button>
                <time
                  className="text-center text-base font-bold text-[#302544]"
                  dateTime={selectedDateKey}
                >
                  {selectedDateLabel}
                </time>
                <button
                  className="rounded-xl border border-[#e7defa] px-4 py-2 text-sm font-semibold text-[#672be0] transition hover:bg-[#f3edff] focus:outline-none focus:ring-2 focus:ring-[#672be0]/30"
                  type="button"
                  onClick={() => handleMoveDate(1)}
                >
                  다음 날짜
                </button>
              </div>

              <div className="mt-4 grid grid-cols-7 gap-2">
                {weekDates.map((date) => {
                  const dateKey = getDateKey(date)
                  const isSelected = dateKey === selectedDateKey
                  const dayTodoCount = todos.filter(
                    (todo) => todo.dateKey === dateKey,
                  ).length

                  return (
                    <button
                      className={[
                        'min-h-16 rounded-2xl border px-2 py-3 text-center transition focus:outline-none focus:ring-2 focus:ring-[#672be0]/30',
                        isSelected
                          ? 'border-[#672be0] bg-[#672be0] text-white shadow-lg shadow-[#672be0]/25'
                          : 'border-[#eee8f8] bg-[#fbfaff] text-[#6f647d] hover:border-[#cbb8f2]',
                      ].join(' ')}
                      type="button"
                      key={dateKey}
                      onClick={() => handleSelectDate(date)}
                      aria-pressed={isSelected}
                    >
                      <span className="block text-xs font-semibold">
                        {formatDayLabel(date)}
                      </span>
                      <span className="mt-1 block text-lg font-bold">
                        {date.getDate()}
                      </span>
                      <span className="sr-only">
                        등록된 Todo {dayTodoCount}개
                      </span>
                    </button>
                  )
                })}
              </div>
            </section>

            <form
              className="flex flex-col gap-3 rounded-2xl border border-[#eee8f8] bg-[#fbfaff] p-3 sm:flex-row"
              onSubmit={handleAddTodo}
              noValidate
            >
              <label className="sr-only" htmlFor="todoInput">
                Todo 입력
              </label>
              <input
                className="min-h-12 flex-1 rounded-xl border border-transparent bg-white px-4 text-base text-[#171321] shadow-sm outline-none transition placeholder:text-[#a79eb5] focus:border-[#672be0] focus:ring-4 focus:ring-[#672be0]/10"
                id="todoInput"
                type="text"
                value={todoInput}
                onChange={(event) => setTodoInput(event.target.value)}
                placeholder="새 Todo를 입력해줘"
                autoComplete="off"
              />
              <button
                className="min-h-12 rounded-xl bg-[#672be0] px-6 text-sm font-bold text-white shadow-lg shadow-[#672be0]/25 transition hover:bg-[#5621c5] focus:outline-none focus:ring-4 focus:ring-[#672be0]/25"
                type="submit"
              >
                추가
              </button>
            </form>

            <p
              className="min-h-6 text-sm font-medium text-[#672be0]"
              role="alert"
              aria-live="polite"
            >
              {message}
            </p>

            <div className="flex flex-col gap-3 border-b border-[#eee8f8] pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#231934]">Todo 목록</h2>
                <p className="mt-1 text-sm text-[#817790]">
                  {selectedFilter === 'all'
                    ? '전체 Todo를 보고 있어요.'
                    : selectedFilter === 'active'
                      ? '아직 완료하지 않은 Todo만 보고 있어요.'
                      : '완료된 Todo만 보고 있어요.'}
                </p>
              </div>

              <div className="grid grid-cols-3 rounded-xl bg-[#f1ebfb] p-1">
                {filters.map((filter) => {
                  const isSelected = selectedFilter === filter.id

                  return (
                    <button
                      className={[
                        'rounded-lg px-3 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-[#672be0]/30',
                        isSelected
                          ? 'bg-white text-[#672be0] shadow-sm'
                          : 'text-[#746b85] hover:text-[#3a2c50]',
                      ].join(' ')}
                      type="button"
                      key={filter.id}
                      onClick={() => setSelectedFilter(filter.id)}
                      aria-pressed={isSelected}
                    >
                      {filter.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <ul className="space-y-3" aria-label="Todo 목록">
              {visibleTodos.map((todo) => (
                <li
                  className={[
                    'rounded-2xl border bg-white p-4 shadow-sm transition',
                    todo.completed
                      ? 'border-[#dceee6] bg-[#f7fcfa]'
                      : 'border-[#eee8f8]',
                  ].join(' ')}
                  key={todo.id}
                >
                  {todo.isEditing ? (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                      <label className="sr-only" htmlFor={`edit-${todo.id}`}>
                        Todo 수정
                      </label>
                      <input
                        className="min-h-11 flex-1 rounded-xl border border-[#d8c8f4] px-4 text-base outline-none transition focus:border-[#672be0] focus:ring-4 focus:ring-[#672be0]/10"
                        id={`edit-${todo.id}`}
                        type="text"
                        value={todo.draftText}
                        onChange={(event) =>
                          handleChangeDraft(todo.id, event.target.value)
                        }
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') {
                            handleSaveEdit(todo.id)
                          }

                          if (event.key === 'Escape') {
                            handleCancelEdit(todo.id)
                          }
                        }}
                        autoFocus
                      />
                      <div className="grid grid-cols-2 gap-2 sm:flex">
                        <button
                          className="rounded-xl bg-[#672be0] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#5621c5] focus:outline-none focus:ring-4 focus:ring-[#672be0]/20"
                          type="button"
                          onClick={() => handleSaveEdit(todo.id)}
                        >
                          저장
                        </button>
                        <button
                          className="rounded-xl border border-[#e7defa] px-4 py-2 text-sm font-bold text-[#746b85] transition hover:bg-[#f5f1fb] focus:outline-none focus:ring-4 focus:ring-[#672be0]/10"
                          type="button"
                          onClick={() => handleCancelEdit(todo.id)}
                        >
                          취소
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <button
                        className="flex min-w-0 flex-1 items-center gap-3 text-left focus:outline-none focus:ring-4 focus:ring-[#672be0]/10"
                        type="button"
                        onClick={() => handleToggleComplete(todo.id)}
                        aria-pressed={todo.completed}
                      >
                        <span
                          className={[
                            'grid size-6 shrink-0 place-items-center rounded-full border text-sm font-bold transition',
                            todo.completed
                              ? 'border-[#2f9364] bg-[#2f9364] text-white'
                              : 'border-[#cbb8f2] text-transparent',
                          ].join(' ')}
                          aria-hidden="true"
                        >
                          ✓
                        </span>
                        <span
                          className={[
                            'min-w-0 break-words text-base font-semibold leading-6',
                            todo.completed
                              ? 'text-[#8c829a] line-through decoration-2'
                              : 'text-[#231934]',
                          ].join(' ')}
                        >
                          {todo.text}
                        </span>
                      </button>

                      <div className="grid grid-cols-3 gap-2 sm:flex">
                        <button
                          className="rounded-xl border border-[#e7defa] px-3 py-2 text-sm font-bold text-[#672be0] transition hover:bg-[#f3edff] focus:outline-none focus:ring-4 focus:ring-[#672be0]/10"
                          type="button"
                          onClick={() => handleStartEdit(todo.id)}
                        >
                          수정
                        </button>
                        <button
                          className="rounded-xl border border-[#dceee6] px-3 py-2 text-sm font-bold text-[#2f9364] transition hover:bg-[#f0faf6] focus:outline-none focus:ring-4 focus:ring-[#2f9364]/10"
                          type="button"
                          onClick={() => handleToggleComplete(todo.id)}
                        >
                          {todo.completed ? '해제' : '완료'}
                        </button>
                        <button
                          className="rounded-xl border border-[#f2d9df] px-3 py-2 text-sm font-bold text-[#c43d5a] transition hover:bg-[#fff4f7] focus:outline-none focus:ring-4 focus:ring-[#c43d5a]/10"
                          type="button"
                          onClick={() => handleDeleteTodo(todo.id)}
                        >
                          삭제
                        </button>
                      </div>
                    </div>
                  )}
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
          </div>
        </div>
      </section>
    </main>
  )
}

export default App
