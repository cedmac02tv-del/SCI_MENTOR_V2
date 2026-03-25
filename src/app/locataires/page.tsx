import { getLocataires } from "@/app/actions/locataires"
import { Card, CardContent } from "@/components/ui/card"
import { Users, Phone, Mail, Plus } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { buttonVariants } from "@/components/ui/button-variants"
import { Badge } from "@/components/ui/badge"

export default async function LocatairesPage() {
  const locataires = await getLocataires()

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold tracking-tight">Locataires</h1>
          <p className="text-muted-foreground mt-1">Gérez vos locataires et leurs contacts.</p>
        </div>
        <Link 
          href="/locataires/nouveau"
          className={buttonVariants({ variant: "default", className: "w-full md:w-auto rounded-xl" })}
        >
          <Plus className="mr-2 h-4 w-4" /> Ajouter un locataire
        </Link>
      </div>

      {locataires.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center border-2 border-dashed rounded-xl bg-slate-50/50 dark:bg-background/50">
          <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <Users className="h-10 w-10 text-primary opacity-80" />
          </div>
          <h2 className="text-xl font-semibold">Aucun locataire enregistré</h2>
          <p className="text-muted-foreground max-w-sm mt-2 mb-6">
            Ajoutez votre premier locataire pour commencer à éditer des baux.
          </p>
          <Link 
            href="/locataires/nouveau"
            className={buttonVariants({ variant: "default", className: "rounded-xl" })}
          >
            <Plus className="mr-2 h-4 w-4" /> Ajouter mon premier locataire
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {locataires.map((locataire: any) => {
            const hasBailActif = locataire.baux.length > 0
            return (
              <Link key={locataire.id} href={`/locataires/${locataire.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer h-full border-border/60">
                  <CardContent className="p-5 flex flex-col h-full">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                          {locataire.prenom.charAt(0)}{locataire.nom.charAt(0)}
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg leading-tight">{locataire.prenom} {locataire.nom}</h3>
                          {hasBailActif && locataire.baux[0].bien && (
                            <p className="text-xs text-muted-foreground truncate max-w-[150px]">
                              {locataire.baux[0].bien.nom}
                            </p>
                          )}
                        </div>
                      </div>
                      <Badge variant={hasBailActif ? "default" : "secondary"} className={hasBailActif ? "bg-success/10 text-success hover:bg-success/20" : ""}>
                        {hasBailActif ? "En location" : "Ancien"}
                      </Badge>
                    </div>

                    <div className="space-y-2 text-sm mt-auto border-t pt-4">
                      {locataire.telephone && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Phone className="h-4 w-4" />
                          <span>{locataire.telephone}</span>
                        </div>
                      )}
                      {locataire.email ? (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Mail className="h-4 w-4" />
                          <span className="truncate">{locataire.email}</span>
                        </div>
                      ) : (
                        <div className="text-xs text-muted-foreground italic">Email non renseigné</div>
                      )}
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
