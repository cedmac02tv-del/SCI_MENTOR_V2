import { getBiens } from "@/app/actions/biens"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Home, MapPin, Users, Plus } from "lucide-react"
import Link from "next/link"
import { buttonVariants } from "@/components/ui/button-variants"

export default async function BiensPage() {
  const biens = await getBiens()

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold tracking-tight">Mes Biens</h1>
          <p className="text-muted-foreground mt-1">Gérez votre portefeuille immobilier.</p>
        </div>
        <Link 
          href="/biens/nouveau"
          className={buttonVariants({ variant: "default", className: "w-full md:w-auto rounded-xl" })}
        >
          <Plus className="mr-2 h-4 w-4" /> Ajouter un bien
        </Link>
      </div>

      {biens.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center border-2 border-dashed rounded-xl bg-slate-50/50 dark:bg-background/50">
          <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <Home className="h-10 w-10 text-primary opacity-80" />
          </div>
          <h2 className="text-xl font-semibold">Aucun bien enregistré</h2>
          <p className="text-muted-foreground max-w-sm mt-2 mb-6">
            Vous n'avez pas encore de bien dans votre SCI. Commencez par ajouter votre premier investissement.
          </p>
          <Link 
            href="/biens/nouveau"
            className={buttonVariants({ variant: "default", className: "rounded-xl" })}
          >
            <Plus className="mr-2 h-4 w-4" /> Ajouter mon premier bien
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {biens.map((bien: any) => {
            const bailActif = bien.baux[0]
            const isOccupied = !!bailActif

            return (
              <Link key={bien.id} href={`/biens/${bien.id}`}>
                <Card className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer h-full border-border/60">
                  <div className="h-32 bg-muted relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary/20" />
                    <div className="absolute top-3 right-3">
                      <Badge variant={isOccupied ? "default" : "secondary"} className={isOccupied ? "bg-success hover:bg-success/90" : "bg-warning hover:bg-warning/90 text-warning-foreground"}>
                        {isOccupied ? "Occupé" : "Vacant"}
                      </Badge>
                    </div>
                  </div>
                  <CardContent className="p-5">
                    <h3 className="font-semibold text-lg line-clamp-1">{bien.nom}</h3>
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1 mb-4">
                      <MapPin className="h-3 w-3" />
                      <span className="truncate">{bien.adresse}</span>
                    </p>
                    
                    <div className="grid grid-cols-2 gap-y-2 text-sm">
                      <div>
                        <span className="text-muted-foreground block text-xs">Type</span>
                        <span className="font-medium capitalize">{bien.type.replace('_', ' ')}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-xs">Surface</span>
                        <span className="font-medium">{bien.surface} m²</span>
                      </div>
                      {isOccupied && bailActif && (
                        <div className="col-span-2 pt-2 mt-2 border-t flex flex-col gap-1">
                          <span className="text-muted-foreground block text-xs">Locataire(s)</span>
                          <span className="font-medium flex items-center gap-1.5 text-sm">
                            <Users className="h-3.5 w-3.5 text-primary" />
                            <span className="truncate">
                              {bailActif.locataires.map((l: any) => `${l.prenom} ${l.nom}`).join(', ')}
                            </span>
                          </span>
                        </div>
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
