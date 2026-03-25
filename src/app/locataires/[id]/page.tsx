import { getLocataire, deleteLocataire } from "@/app/actions/locataires"
import { LocataireForm } from "@/components/locataires/locataire-form"
import { ChevronLeft, Trash2 } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { buttonVariants } from "@/components/ui/button-variants"
import { notFound, redirect } from "next/navigation"

export default async function LocataireDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const locataire = await getLocataire(id)

  if (!locataire) {
    notFound()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link 
            href="/locataires" 
            className={buttonVariants({ variant: "ghost", size: "icon", className: "h-8 w-8 rounded-full" })}
          >
            <ChevronLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-heading font-bold tracking-tight">Profil de {locataire.prenom} {locataire.nom}</h1>
            <p className="text-muted-foreground text-sm">Mettez à jour les coordonnées du locataire.</p>
          </div>
        </div>

        <form action={async () => {
          "use server"
          const res = await deleteLocataire(id)
          if(res.success) redirect("/locataires")
        }}>
          <Button variant="destructive" size="sm" type="submit" className="w-full sm:w-auto">
            <Trash2 className="h-4 w-4 mr-2" /> Archiver le locataire
          </Button>
        </form>
      </div>

      <div className="bg-card w-full rounded-xl border border-border/50 p-6 shadow-sm">
        <LocataireForm initialData={locataire} />
      </div>
    </div>
  )
}
