import { getBien, deleteBien } from "@/app/actions/biens"
import { BienForm } from "@/components/biens/bien-form"
import { ChevronLeft, Trash2 } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { buttonVariants } from "@/components/ui/button-variants"
import { notFound, redirect } from "next/navigation"

export default async function BienDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const bien = await getBien(id)

  if (!bien) {
    notFound()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link 
            href="/biens" 
            className={buttonVariants({ variant: "ghost", size: "icon", className: "h-8 w-8 rounded-full" })}
          >
            <ChevronLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-heading font-bold tracking-tight">Modifier {bien.nom}</h1>
            <p className="text-muted-foreground text-sm">Mettez à jour les informations du bien.</p>
          </div>
        </div>

        {/* Delete form acting as a server action directly or client component? We'll use a simple form for now */}
        <form action={async () => {
          "use server"
          const res = await deleteBien(id)
          if(res.success) redirect("/biens")
        }}>
          <Button variant="destructive" size="sm" type="submit" className="w-full sm:w-auto">
            <Trash2 className="h-4 w-4 mr-2" /> Supprimer le bien
          </Button>
        </form>
      </div>

      <div className="bg-card w-full rounded-xl border border-border/50 p-6 shadow-sm">
        <BienForm initialData={bien} />
      </div>
    </div>
  )
}
