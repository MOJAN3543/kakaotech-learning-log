export default function Loading() {
  return (
    <main className="grid min-h-svh place-items-center bg-[#f7f5fb] px-4 text-[#171321]">
      <div className="w-full max-w-4xl rounded-[28px] border border-[#e7defa] bg-white p-8 shadow-[0_24px_80px_rgba(50,31,96,0.12)]">
        <div className="h-4 w-28 rounded-full bg-[#eee8f8]" />
        <div className="mt-5 h-10 w-72 max-w-full rounded-full bg-[#eee8f8]" />
        <div className="mt-8 grid grid-cols-3 gap-3">
          <div className="h-16 rounded-2xl bg-[#fbfaff]" />
          <div className="h-16 rounded-2xl bg-[#fbfaff]" />
          <div className="h-16 rounded-2xl bg-[#fbfaff]" />
        </div>
      </div>
    </main>
  )
}
