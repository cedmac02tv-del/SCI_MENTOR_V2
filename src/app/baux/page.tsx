import { getBaux } from "@/app/actions/baux"
import { Card, CardContent } from "@/components/ui/card"
import { FileText, Plus, Home as HomeIcon, CalendarDays, Euro } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { buttonVariants } from "@/components/ui/button-variants"
import { Badge } from "@/components/ui/badge"

export default async function BauxPage() {
  const baux = await getBaux()

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold tracking-tight">Baux & Contrats</h1>
          <p className="text-muted-foreground mt-1">Vos contrats de location en cours et passés.</p>
        </div>
        <Link 
          href="/baux/nouveau"
          className={buttonVariants({ variant: "default", className: "w-full md:w-auto rounded-xl" })}
        >
          <Plus className="mr-2 h-4 w-4" /> Créer un bail
        </Link>
      </div>

      {baux.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center border-2 border-dashed rounded-xl bg-slate-50/50 dark:bg-background/50">
          <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <FileText className="h-10 w-10 text-primary opacity-80" />
          </div>
          <h2 className="text-xl font-semibold">Aucun bail enregistré</h2>
          <p className="text-muted-foreground max-w-sm mt-2 mb-6">
            Créez votre premier contrat de location pour lier vos biens à vos locataires.
          </p>
          <Link 
            href="/baux/nouveau"
            className={buttonVariants({ variant: "default", className: "rounded-xl" })}
          >
            <Plus className="mr-2 h-4 w-4" /> Créer mon premier bail
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {baux.map((bail: any) => {
            const locatairesNames = bail.locataires.map((l: any) => `${l.prenom} ${l.nom}`).join(', ')
            const isActif = bail.actif

            return (
              <Link key={bail.id} href={`/baux/${bail.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer h-full border-border/60">
                  <CardContent className="p-5 flex flex-col h-full">
                    <div className="flex justify-between items-start mb-3 border-b pb-3">
                      <div>
                        {bail.bien ? (
                          <div className="flex items-center gap-2 text-primary font-semibold">
                            <HomeIcon className="h-4 w-4" />
                            <span className="truncate">{bail.bien.nom}</span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground italic">Bien introuvable</span>
                        )}
                        <h3 className="font-heading text-lg mt-1 line-clamp-1">{locatairesNames || "Sans locataire"}</h3>
                      </div>
                      <Badge variant={isActif ? "default" : "secondary"} className={isActif ? "bg-success hover:bg-success/90" : ""}>
                        {isActif ? "Actif" : "Terminé"}
                      </Badge>
                    </div>

                    <div className="space-y-2 mt-auto text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <CalendarDays className="h-4 w-4" />
                        <span>Depuis le {new Date(bail.date_debut).toLocaleDateString("fr-FR")}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Euro className="h-4 w-4" />
                        <span className="font-medium text-foreground">
                          {bail.montant_loyer_hc + bail.montant_charges} € <span className="text-xs font-normal">({bail.type_bail})</span>
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
