import { LocataireForm } from "@/components/locataires/locataire-form"
import { ChevronLeft } from "lucide-react"
import Link from "next/link"
import { buttonVariants } from "@/components/ui/button-variants"

export default function NouveauLocatairePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link 
          href="/locataires" 
          className={buttonVariants({ variant: "ghost", size: "icon", className: "h-8 w-8 rounded-full" })}
        >
          <ChevronLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-heading font-bold tracking-tight">Ajouter un locataire</h1>
          <p className="text-muted-foreground text-sm">Renseignez les coordonnées de votre locataire.</p>
        </div>
      </div>

      <div className="bg-card w-full rounded-xl border border-border/50 p-6 shadow-sm">
        <LocataireForm />
      </div>
    </div>
  )
}
