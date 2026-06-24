"use client"

export default function Error({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <main className="grid min-h-svh place-items-center bg-[#f7f5fb] px-4 text-[#171321]">
      <div className="w-full max-w-lg rounded-[28px] border border-[#f2d9df] bg-white p-8 text-center shadow-[0_24px_80px_rgba(50,31,96,0.12)]">
        <p className="text-sm font-semibold text-[#c43d5a]">Focus Board</p>
        <h1 className="mt-3 text-2xl font-bold">Todo를 불러오지 못했어요.</h1>
        <p className="mt-3 text-sm leading-6 text-[#746b85]">
          FastAPI 서버가 실행 중인지 확인한 뒤 다시 시도해주세요.
        </p>
        <button
          className="mt-6 min-h-11 rounded-xl bg-[#672be0] px-5 text-sm font-bold text-white transition hover:bg-[#5621c5] focus:outline-none focus:ring-4 focus:ring-[#672be0]/20"
          type="button"
          onClick={() => reset()}
        >
          다시 시도
        </button>
      </div>
    </main>
  )
}
