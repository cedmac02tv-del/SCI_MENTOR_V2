import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Bell, AlertTriangle, AlertCircle, Info, CheckCircle2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatDistanceToNow } from "date-fns"
import { fr } from "date-fns/locale"

interface Alerte {
  id: string
  titre: string
  contenu: string
  type: string
  lue: boolean
  cree_par: string | null
  created_at: Date
}

interface AlertsPanelProps {
  alerts: Alerte[]
}

const getIconForType = (type: string) => {
  switch (type) {
    case 'error': return <AlertCircle className="h-5 w-5 text-destructive" />
    case 'warning': return <AlertTriangle className="h-5 w-5 text-warning" />
    case 'success': return <CheckCircle2 className="h-5 w-5 text-success" />
    default: return <Info className="h-5 w-5 text-primary" />
  }
}

export function AlertsPanel({ alerts }: AlertsPanelProps) {
  return (
    <Card className="col-span-1 shadow-sm border-border/50 bg-background/95 backdrop-blur-sm flex flex-col h-full">
      <CardHeader className="pb-3 border-b border-border/40">
        <div className="flex items-center justify-between">
          <CardTitle className="font-heading flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            Alertes Récentes
          </CardTitle>
          {alerts.length > 0 && (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-[10px] font-medium text-white">
              {alerts.length}
            </span>
          )}
        </div>
        <CardDescription>Actions requises et notifications</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 overflow-auto p-0">
        {alerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center text-muted-foreground">
            <div className="h-12 w-12 rounded-full bg-secondary/10 flex items-center justify-center mb-3">
              <CheckCircle2 className="h-6 w-6 text-success opacity-80" />
            </div>
            <p className="font-medium text-sm">Tout est en ordre !</p>
            <p className="text-xs mt-1">Aucune alerte en cours pour votre SCI.</p>
          </div>
        ) : (
          <div className="divide-y divide-border/40">
            {alerts.map((alerte) => (
              <div 
                key={alerte.id} 
                className={cn(
                  "p-4 flex gap-4 transition-colors hover:bg-muted/50",
                  !alerte.lue && "bg-primary/5"
                )}
              >
                <div className="mt-0.5 shrink-0">
                  {getIconForType(alerte.type)}
                </div>
                <div className="flex-1 space-y-1">
                  <p className={cn("text-sm font-medium leading-none", !alerte.lue && "font-semibold")}>
                    {alerte.titre}
                  </p>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {alerte.contenu}
                  </p>
                  <p className="text-[10px] text-muted-foreground/80 mt-2 font-mono">
                    {formatDistanceToNow(new Date(alerte.created_at), { addSuffix: true, locale: fr })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
