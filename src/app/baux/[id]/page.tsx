import { getBail, deleteBail } from "@/app/actions/baux"
import { getBiens } from "@/app/actions/biens"
import { getLocataires } from "@/app/actions/locataires"
import { BailForm } from "@/components/baux/bail-form"
import { ChevronLeft, Trash2 } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { buttonVariants } from "@/components/ui/button-variants"
import { notFound, redirect } from "next/navigation"

export default async function BailDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  const [bail, biens, locataires] = await Promise.all([
    getBail(id),
    getBiens(),
    getLocataires()
  ])

  if (!bail) {
    notFound()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link 
            href="/baux" 
            className={buttonVariants({ variant: "ghost", size: "icon", className: "h-8 w-8 rounded-full" })}
          >
            <ChevronLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-heading font-bold tracking-tight">Modifier Bail</h1>
            <p className="text-muted-foreground text-sm">
              {bail.bien?.nom} - {bail.locataires.map((l: any) => l.nom).join(', ')}
            </p>
          </div>
        </div>

        <form action={async () => {
          "use server"
          const res = await deleteBail(id)
          if(res.success) redirect("/baux")
        }}>
          <Button variant="destructive" size="sm" type="submit" className="w-full sm:w-auto">
            <Trash2 className="h-4 w-4 mr-2" /> Clôturer/Archiver ce contrat
          </Button>
        </form>
      </div>

      <div className="bg-card w-full rounded-xl border border-border/50 p-6 shadow-sm">
        <BailForm initialData={bail} biens={biens} locataires={locataires} />
      </div>
    </div>
  )
}
