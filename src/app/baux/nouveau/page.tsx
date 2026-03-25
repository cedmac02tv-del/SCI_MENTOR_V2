import { BailForm } from "@/components/baux/bail-form"
import { ChevronLeft } from "lucide-react"
import Link from "next/link"
import { buttonVariants } from "@/components/ui/button-variants"
import { getBiens } from "@/app/actions/biens"
import { getLocataires } from "@/app/actions/locataires"

export default async function NouveauBailPage() {
  const biens = await getBiens()
  const locataires = await getLocataires()

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link 
          href="/baux" 
          className={buttonVariants({ variant: "ghost", size: "icon", className: "h-8 w-8 rounded-full" })}
        >
          <ChevronLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-heading font-bold tracking-tight">Nouveau Bail</h1>
          <p className="text-muted-foreground text-sm">Créez un contrat de location.</p>
        </div>
      </div>

      <div className="bg-card w-full rounded-xl border border-border/50 p-6 shadow-sm">
        {biens.length === 0 || locataires.length === 0 ? (
          <div className="text-center py-10">
            <h3 className="text-lg font-semibold text-warning mb-2">Données manquantes</h3>
            <p className="text-muted-foreground max-w-md mx-auto mb-6">
              Pour créer un bail, vous devez avoir au moins un bien et un locataire enregistrés dans le système.
            </p>
            <div className="flex justify-center gap-4">
              <Link href="/biens/nouveau" className={buttonVariants({ variant: "outline" })}>Créer un Bien</Link>
              <Link href="/locataires/nouveau" className={buttonVariants({ variant: "outline" })}>Créer un Locataire</Link>
            </div>
          </div>
        ) : (
          <BailForm biens={biens} locataires={locataires} />
        )}
      </div>
    </div>
  )
}
