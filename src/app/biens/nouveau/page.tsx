import { BienForm } from "@/components/biens/bien-form"
import { ChevronLeft } from "lucide-react"
import Link from "next/link"
import { buttonVariants } from "@/components/ui/button-variants"

export default function NouveauBienPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link 
          href="/biens" 
          className={buttonVariants({ variant: "ghost", size: "icon", className: "h-8 w-8 rounded-full" })}
        >
          <ChevronLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-heading font-bold tracking-tight">Ajouter un bien</h1>
          <p className="text-muted-foreground text-sm">Renseignez les informations de votre nouveau bien.</p>
        </div>
      </div>

      <div className="bg-card w-full rounded-xl border border-border/50 p-6 shadow-sm">
        <BienForm />
      </div>
    </div>
  )
}
