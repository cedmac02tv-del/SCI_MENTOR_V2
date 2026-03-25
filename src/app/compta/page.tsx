import { getEcritures } from "@/app/actions/compta"
import { getBiens } from "@/app/actions/biens"
import { ComptaList } from "@/components/compta/compta-list"
import { EcritureForm } from "@/components/compta/ecriture-form"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Wallet, TrendingUp, TrendingDown, Landmark } from "lucide-react"

export default async function ComptaPage() {
  const [ecritures, biens] = await Promise.all([
    getEcritures(), // On prend tout pour le moment ou on pourrait paginer/filtrer
    getBiens()
  ])

  // Simple calcul des totaux
  let totalRecettes = 0
  let totalDepenses = 0
  ecritures.forEach(e => {
    if (e.type === "RECETTE") totalRecettes += e.montant
    else totalDepenses += e.montant
  })
  const solde = totalRecettes - totalDepenses

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold tracking-tight">Comptabilité</h1>
        <p className="text-muted-foreground mt-1">Suivez les revenus et dépenses de votre SCI.</p>
      </div>

      {/* Résumé */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-card p-5 rounded-xl border flex items-center justify-between shadow-sm">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Solde Net</p>
            <p className={`text-2xl font-bold ${solde >= 0 ? 'text-success' : 'text-destructive'}`}>
              {solde.toFixed(2)} €
            </p>
          </div>
          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Landmark className="h-6 w-6 text-primary" />
          </div>
        </div>
        
        <div className="bg-card p-5 rounded-xl border flex items-center justify-between shadow-sm">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Recettes Totales</p>
            <p className="text-2xl font-bold text-success">+{totalRecettes.toFixed(2)} €</p>
          </div>
          <div className="h-10 w-10 rounded-full bg-success/10 flex items-center justify-center text-success">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>
        
        <div className="bg-card p-5 rounded-xl border flex items-center justify-between shadow-sm">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Dépenses Totales</p>
            <p className="text-2xl font-bold text-destructive">-{totalDepenses.toFixed(2)} €</p>
          </div>
          <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center text-destructive">
            <TrendingDown className="h-5 w-5" />
          </div>
        </div>
      </div>

      <Tabs defaultValue="liste" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="liste">Historique des Opérations</TabsTrigger>
          <TabsTrigger value="nouvelle">Nouvelle Opération</TabsTrigger>
        </TabsList>
        
        <TabsContent value="liste" className="mt-0">
          <div className="bg-card p-4 rounded-xl border shadow-sm">
            <ComptaList ecritures={ecritures} />
          </div>
        </TabsContent>
        
        <TabsContent value="nouvelle" className="mt-0">
          <EcritureForm biens={biens} />
        </TabsContent>
      </Tabs>
      
    </div>
  )
}
