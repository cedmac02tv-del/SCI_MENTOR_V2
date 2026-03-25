"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, Plus, Home as HomeIcon, ArrowUpRight, ArrowDownRight, Trash2 } from "lucide-react"
import { deleteEcriture } from "@/app/actions/compta"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

export function ComptaList({ ecritures }: { ecritures: any[] }) {
  const router = useRouter()
  const [loadingId, setLoadingId] = useState<string | null>(null)

  const handleDelete = async (id: string) => {
    if(!confirm("Supprimer cette écriture ?")) return
    setLoadingId(id)
    try {
      const res = await deleteEcriture(id)
      if(res.success) toast.success("Écriture supprimée")
      else toast.error("Erreur de suppression")
    } catch {
      toast.error("Erreur")
    } finally {
      setLoadingId(null)
    }
  }

  return (
    <div className="space-y-4">
      {ecritures.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-xl">
          Aucune écriture comptable. Cliquez sur "Nouvelle Opération" pour commencer.
        </div>
      ) : (
        <div className="grid gap-3">
          {ecritures.map((ecriture) => {
            const isRecette = ecriture.type === "RECETTE"
            return (
              <Card key={ecriture.id} className="overflow-hidden hover:bg-muted/30 transition-colors">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className={`h-12 w-12 rounded-full flex items-center justify-center flex-shrink-0 ${isRecette ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>
                    {isRecette ? <ArrowUpRight className="h-6 w-6" /> : <ArrowDownRight className="h-6 w-6" />}
                  </div>
                  
                  <div className="flex-1 w-full flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                    <div>
                      <h3 className="font-semibold text-base line-clamp-1">{ecriture.libelle}</h3>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(ecriture.date).toLocaleDateString()}
                        </span>
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-normal">
                          {ecriture.categorie.replace('_', ' ')}
                        </Badge>
                        {ecriture.bien && (
                          <span className="flex items-center gap-1 font-medium text-foreground">
                            <HomeIcon className="h-3 w-3" />
                            {ecriture.bien.nom}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between sm:justify-end gap-6 sm:w-auto w-full">
                      <div className={`text-right font-bold text-lg ${isRecette ? 'text-success' : 'text-foreground'}`}>
                        {isRecette ? '+' : '-'}{ecriture.montant.toFixed(2)} €
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 w-8"
                        onClick={() => handleDelete(ecriture.id)}
                        disabled={loadingId === ecriture.id}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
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
