"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button, buttonVariants } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, ChevronLeft, ChevronRight, CheckCircle2, AlertCircle, Clock } from "lucide-react"
import { encaisserLoyer } from "@/app/actions/loyers"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

export function LoyersList({ initialLoyers, initialMois, initialAnnee }: { initialLoyers: any[], initialMois: number, initialAnnee: number }) {
  const router = useRouter()
  const [loadingId, setLoadingId] = useState<string | null>(null)

  const handleEncaisser = async (id: string, montantAttendu: number) => {
    setLoadingId(id)
    try {
      const res = await encaisserLoyer(id, montantAttendu)
      if (res.success) {
        toast.success("Loyer encaissé avec succès")
      } else {
        toast.error("Erreur")
      }
    } catch (e) {
      toast.error("Erreur de connexion")
    } finally {
      setLoadingId(null)
    }
  }

  const navigateMonth = (offset: number) => {
    let m = initialMois + offset
    let y = initialAnnee
    if (m > 12) { m = 1; y += 1 }
    if (m < 1) { m = 12; y -= 1 }
    router.push(`/loyers?mois=${m}&annee=${y}`)
  }

  const moisNom = new Date(initialAnnee, initialMois - 1, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })

  // Stats
  const totalAttendu = initialLoyers.reduce((acc, l) => acc + l.montant_attendu, 0)
  const totalPercu = initialLoyers.reduce((acc, l) => acc + (l.montant_percu || 0), 0)
  const txRecouvrement = totalAttendu > 0 ? (totalPercu / totalAttendu) * 100 : 0

  return (
    <div className="space-y-6">
      {/* En-tête de mois */}
      <div className="flex items-center justify-between bg-card p-4 rounded-xl border shadow-sm">
        <Button variant="ghost" size="icon" onClick={() => navigateMonth(-1)}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-2 font-semibold text-lg capitalize">
          <Calendar className="h-5 w-5 text-primary" />
          {moisNom}
        </div>
        <Button variant="ghost" size="icon" onClick={() => navigateMonth(1)}>
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      {/* Résumé du mois */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="bg-card p-4 rounded-xl border">
          <p className="text-sm text-muted-foreground">À percevoir</p>
          <p className="text-xl font-bold">{totalAttendu.toFixed(0)} €</p>
        </div>
        <div className="bg-card p-4 rounded-xl border">
          <p className="text-sm text-muted-foreground">Encaissé</p>
          <p className="text-xl font-bold text-success">{totalPercu.toFixed(0)} €</p>
        </div>
        <div className="bg-card p-4 rounded-xl border col-span-2 md:col-span-1">
          <p className="text-sm text-muted-foreground">Recouvrement</p>
          <div className="flex items-center gap-2">
            <p className="text-xl font-bold">{txRecouvrement.toFixed(0)}%</p>
            <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
              <div 
                className={`h-full ${txRecouvrement === 100 ? 'bg-success' : 'bg-primary'}`} 
                style={{ width: `${Math.min(100, txRecouvrement)}%` }} 
              />
            </div>
          </div>
        </div>
      </div>

      {/* Liste des Loyers */}
      {initialLoyers.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-xl">
          Aucun loyer attendu pour ce mois.
        </div>
      ) : (
        <div className="space-y-4">
          {initialLoyers.map((loyer) => {
            const isPaye = loyer.statut === "PAYE"
            const isRetard = loyer.statut === "EN_RETARD"
            const locatairesNames = loyer.bail.locataires.map((l: any) => l.nom).join(', ')

            return (
              <Card key={loyer.id} className={`overflow-hidden transition-colors ${isPaye ? 'bg-muted/30 border-success/20' : ''}`}>
                <CardContent className="p-0">
                  <div className="flex flex-col sm:flex-row items-center p-4 gap-4">
                    {/* Infos */}
                    <div className="flex-1 w-full flex justify-between sm:justify-start items-center gap-4">
                      <div className={`h-12 w-12 rounded-full flex items-center justify-center flex-shrink-0 ${isPaye ? 'bg-success/10 text-success' : isRetard ? 'bg-destructive/10 text-destructive' : 'bg-warning/10 text-warning'}`}>
                        {isPaye ? <CheckCircle2 className="h-6 w-6" /> : isRetard ? <AlertCircle className="h-6 w-6" /> : <Clock className="h-6 w-6" />}
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg line-clamp-1">{loyer.bail.bien.nom}</h3>
                        <p className="text-sm text-muted-foreground">{locatairesNames || "Locataire Inconnu"}</p>
                        <p className="text-xs text-muted-foreground mt-1">Exigible le {loyer.bail.jour_exigibilite} du mois</p>
                      </div>
                    </div>

                    {/* Montant & Action */}
                    <div className="flex items-center justify-between w-full sm:w-auto gap-6 sm:pl-4 sm:border-l">
                      <div className="text-right">
                        <p className="text-2xl font-bold">{loyer.montant_attendu} €</p>
                        <Badge variant={isPaye ? "default" : isRetard ? "destructive" : "secondary"} className={isPaye ? "bg-success/10 text-success hover:bg-success/20" : isRetard ? "" : "bg-warning/10 text-warning hover:bg-warning/20"}>
                          {isPaye ? "Payé" : isRetard ? "En Retard" : "À Payer"}
                        </Badge>
                      </div>
                      {!isPaye && (
                        <Button 
                          onClick={() => handleEncaisser(loyer.id, loyer.montant_attendu)}
                          disabled={loadingId === loyer.id}
                        >
                          {loadingId === loyer.id ? "..." : "Encaisser"}
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
