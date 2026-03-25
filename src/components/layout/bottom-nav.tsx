"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { navigation, bottomNavItems } from "@/lib/navigation"
import { cn } from "@/lib/utils"
import { Menu, X } from "lucide-react"
import { useState } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

export function BottomNav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  // Les autres liens non inclus dans la bottom nav
  const otherLinks = navigation.filter(
    (navItem) => !bottomNavItems.some((bItem) => bItem.href === navItem.href)
  )

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 z-50 flex h-16 items-center border-t bg-background/80 px-2 pb-safe backdrop-blur-lg md:hidden">
        {bottomNavItems.map((item) => {
          const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== "/")
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-1 flex-col items-center justify-center gap-1 overflow-hidden transition-colors",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <div
                className={cn(
                  "flex h-8 w-14 items-center justify-center rounded-full transition-all duration-300",
                  isActive ? "bg-primary/15" : "bg-transparent"
                )}
              >
                <item.icon className={cn("h-5 w-5", isActive && "fill-primary/20")} />
              </div>
              <span className="text-[10px] font-medium leading-none">{item.name}</span>
            </Link>
          )
        })}

        {/* Bouton Plus pour ouvrir le sheet avec le reste des liens */}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            className="flex flex-1 flex-col items-center justify-center gap-1 overflow-hidden transition-colors text-muted-foreground hover:text-foreground"
          >
            <div className="flex h-8 w-14 items-center justify-center rounded-full bg-transparent">
              <Menu className="h-5 w-5" />
            </div>
            <span className="text-[10px] font-medium leading-none">Plus</span>
          </SheetTrigger>
          <SheetContent side="bottom" className="rounded-t-3xl max-h-[85vh]">
            <SheetHeader className="text-left pb-4 border-b">
              <SheetTitle>Menu</SheetTitle>
            </SheetHeader>
            <div className="grid grid-cols-4 gap-4 py-6">
              {otherLinks.map((item) => {
                const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== "/")
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex flex-col items-center gap-2",
                      isActive ? "text-primary" : "text-muted-foreground"
                    )}
                  >
                    <div className={cn(
                      "flex h-14 w-14 items-center justify-center rounded-2xl transition-colors",
                      isActive ? "bg-primary/15" : "bg-muted"
                    )}>
                      <item.icon className="h-6 w-6" />
                    </div>
                    <span className="text-xs font-medium text-center">{item.name}</span>
                  </Link>
                )
              })}
            </div>
            {/* Espace pour paramètres, etc */}
            <div className="border-t pt-4">
              <Link
                href="/parametres"
                onClick={() => setOpen(false)}
                className="flex items-center p-4 rounded-xl hover:bg-muted transition-colors gap-3"
              >
                <div className="h-10 w-10 bg-secondary/10 text-secondary rounded-full flex items-center justify-center">
                  <span className="font-bold">S</span>
                </div>
                <div>
                  <div className="font-medium text-sm">Paramètres SCI</div>
                  <div className="text-xs text-muted-foreground">Configuration, mentions..</div>
                </div>
              </Link>
            </div>
          </SheetContent>
        </Sheet>
      </div>
      {/* Spacer pour éviter que le contenu soit caché sous la navbar sur mobile */}
      <div className="h-16 w-full md:hidden pb-safe" />
    </>
  )
}
