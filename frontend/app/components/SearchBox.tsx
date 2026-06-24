"use client"

import { useEffect, useState, useTransition } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

export function SearchBox({ initialSearch }: { initialSearch: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [value, setValue] = useState(initialSearch)
  const [, startTransition] = useTransition()

  useEffect(() => {
    setValue(initialSearch)
  }, [initialSearch])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString())

      if (value.trim()) {
        params.set("search", value.trim())
      } else {
        params.delete("search")
      }

      startTransition(() => {
        router.replace(`${pathname}?${params.toString()}`)
      })
    }, 300)

    return () => window.clearTimeout(timer)
  }, [pathname, router, searchParams, value])

  return (
    <label className="block w-full sm:max-w-xs">
      <span className="sr-only">Todo 검색</span>
      <input
        className="min-h-11 w-full rounded-xl border border-[#e7defa] bg-white px-4 text-sm text-[#171321] shadow-sm outline-none transition placeholder:text-[#a79eb5] focus:border-[#672be0] focus:ring-4 focus:ring-[#672be0]/10"
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Todo 검색"
        autoComplete="off"
      />
    </label>
  )
}
