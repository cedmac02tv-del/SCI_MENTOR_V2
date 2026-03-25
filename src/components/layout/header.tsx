"use client"

import { useTheme } from "next-themes"
import { Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import Link from "next/link"

export function Header() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <header className="sticky top-0 z-40 flex h-14 w-full items-center justify-between border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:px-6">
      <div className="flex items-center gap-4 md:hidden">
        <Link href="/" className="flex items-center gap-2 font-heading font-semibold tracking-tight">
          <div className="flex h-7 w-7 items-center justify-center rounded bg-primary text-primary-foreground">
            <span className="font-bold text-sm">S</span>
          </div>
          <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            SCI Mentor
          </span>
        </Link>
      </div>
      
      {/* Spacer pour desktop où le logo est dans la sidebar */}
      <div className="hidden md:flex flex-1" />

      <div className="flex items-center gap-2 ml-auto">
        {mounted && (
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full w-9 h-9"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            title="Changer le thème"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-warning" />
            ) : (
              <Moon className="h-4 w-4 text-slate-500" />
            )}
            <span className="sr-only">Toggle theme</span>
          </Button>
        )}
      </div>
    </header>
  )
}
