import { getLoyers } from "@/app/actions/loyers"
import { LoyersList } from "@/components/loyers/loyers-list"

export default async function LoyersPage({ searchParams }: { searchParams: Promise<{ mois?: string, annee?: string }> }) {
  const params = await searchParams
  
  const currentMonth = new Date().getMonth() + 1
  const currentYear = new Date().getFullYear()
  
  const mois = params.mois ? parseInt(params.mois) : currentMonth
  const annee = params.annee ? parseInt(params.annee) : currentYear

  const loyers = await getLoyers(mois, annee)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold tracking-tight">Suivi des Loyers</h1>
        <p className="text-muted-foreground mt-1">Gérez vos encaissements mois par mois.</p>
      </div>

      <LoyersList initialLoyers={loyers} initialMois={mois} initialAnnee={annee} />
    </div>
  )
}
