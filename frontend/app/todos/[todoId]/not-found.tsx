import Link from "next/link"

export default function NotFound() {
  return (
    <main className="grid min-h-svh place-items-center bg-[#f7f5fb] px-4 text-[#171321]">
      <div className="w-full max-w-lg rounded-[28px] border border-[#e7defa] bg-white p-8 text-center shadow-[0_24px_80px_rgba(50,31,96,0.12)]">
        <p className="text-sm font-semibold text-[#672be0]">Focus Board</p>
        <h1 className="mt-3 text-2xl font-bold">Todo를 찾을 수 없어요.</h1>
        <Link
          className="mt-6 inline-grid min-h-11 place-items-center rounded-xl bg-[#672be0] px-5 text-sm font-bold text-white transition hover:bg-[#5621c5] focus:outline-none focus:ring-4 focus:ring-[#672be0]/20"
          href="/todos"
        >
          목록으로 돌아가기
        </Link>
      </div>
    </main>
  )
}
