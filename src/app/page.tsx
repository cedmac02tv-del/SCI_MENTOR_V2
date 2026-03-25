import { getDashboardData } from "@/app/actions/dashboard"
import { KpiCard } from "@/components/dashboard/kpi-card"
import { CashFlowChart } from "@/components/dashboard/cash-flow-chart"
import { AlertsPanel } from "@/components/dashboard/alerts-panel"
import { HandCoins, Building2, AlertOctagon, TrendingUp } from "lucide-react"

export default async function DashboardPage() {
  const data = await getDashboardData()

  // Format currency
  const formatEUR = (val: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(val)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold tracking-tight">Bonjour, SCI Mentor 👋</h1>
          <p className="text-muted-foreground mt-1">Voici le résumé financier et de gestion pour ce mois-ci.</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Revenus Mensuels"
          value={formatEUR(data.revenusMensuels)}
          icon={HandCoins}
          iconClassName="bg-success/10 text-success"
          trend={{ value: 12.5, isPositive: true }}
          description="vs mois dernier"
        />
        <KpiCard
          title="Charges Mensuelles"
          value={formatEUR(data.chargesMensuelles)}
          icon={TrendingUp}
          iconClassName="bg-primary/10 text-primary"
        />
        <KpiCard
          title="Taux d'Occupation"
          value={`${data.tauxOccupation}%`}
          icon={Building2}
          iconClassName="bg-secondary/10 text-secondary"
        />
        <KpiCard
          title="Loyers Impayés"
          value={formatEUR(data.loyersImpayes)}
          icon={AlertOctagon}
          iconClassName="bg-destructive/10 text-destructive"
          className={data.loyersImpayes > 0 ? "border-destructive/30" : ""}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-3 items-start">
        <CashFlowChart data={data.chartData} />
        <div className="lg:h-[386px]">
          <AlertsPanel alerts={data.alertes as any} />
        </div>
      </div>
    </div>
  )
}
