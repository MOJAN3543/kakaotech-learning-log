import Link from "next/link"

export function TodoForm({
  action,
  dateKey,
  defaultText = "",
  submitLabel,
}: {
  action: (formData: FormData) => Promise<void>
  dateKey: string
  defaultText?: string
  submitLabel: string
}) {
  return (
    <form
      className="flex flex-col gap-3 rounded-2xl border border-[#eee8f8] bg-[#fbfaff] p-3 sm:flex-row"
      action={action}
    >
      <input type="hidden" name="dateKey" value={dateKey} />
      <label className="sr-only" htmlFor="todoText">
        Todo 입력
      </label>
      <input
        className="min-h-12 flex-1 rounded-xl border border-transparent bg-white px-4 text-base text-[#171321] shadow-sm outline-none transition placeholder:text-[#a79eb5] focus:border-[#672be0] focus:ring-4 focus:ring-[#672be0]/10"
        id="todoText"
        name="text"
        type="text"
        defaultValue={defaultText}
        placeholder="새 Todo를 입력해줘"
        autoComplete="off"
        required
      />
      <div className="grid grid-cols-2 gap-2 sm:flex">
        <button
          className="min-h-12 rounded-xl bg-[#672be0] px-6 text-sm font-bold text-white shadow-lg shadow-[#672be0]/25 transition hover:bg-[#5621c5] focus:outline-none focus:ring-4 focus:ring-[#672be0]/25"
          type="submit"
        >
          {submitLabel}
        </button>
        <Link
          className="grid min-h-12 place-items-center rounded-xl border border-[#e7defa] px-6 text-sm font-bold text-[#746b85] transition hover:bg-[#f5f1fb] focus:outline-none focus:ring-4 focus:ring-[#672be0]/10"
          href={`/todos?date=${dateKey}`}
        >
          취소
        </Link>
      </div>
    </form>
  )
}
