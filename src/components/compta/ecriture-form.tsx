"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { createEcriture } from "@/app/actions/compta"

const formSchema = z.object({
  type: z.enum(["RECETTE", "DEPENSE"]),
  date: z.string().min(1, "Date requise"),
  libelle: z.string().min(2, "Libellé requis"),
  montant: z.coerce.number().min(0.01, "Montant invalide"),
  categorie: z.string().min(1, "Catégorie requise"),
  bien_id: z.string().optional().or(z.literal('none')),
  note: z.string().optional(),
})

export function EcritureForm({ biens }: { biens: any[] }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      type: "DEPENSE",
      date: new Date().toISOString().split('T')[0],
      libelle: "",
      montant: "" as unknown as number,
      categorie: "TRAVAUX",
      bien_id: "none",
      note: ""
    },
  })

  // Changer catégories selon type
  const isRecette = form.watch("type") === "RECETTE"

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true)
    try {
      const data = { ...values, bien_id: values.bien_id === 'none' ? undefined : values.bien_id }
      const res = await createEcriture(data)
      if (res.success) {
        toast.success("Opération enregistrée")
        router.push("/compta")
        router.refresh()
      } else {
        toast.error(res.error || "Erreur lors de l'enregistrement")
      }
    } catch (error) {
      toast.error("Une erreur inattendue est survenue")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit as any)} className="space-y-6 max-w-2xl bg-card p-6 rounded-xl border">
        
        <div className="flex gap-4 p-1 bg-muted rounded-lg w-full max-w-xs mb-6">
          <Button
            type="button"
            variant={!isRecette ? "default" : "ghost"}
            className={`w-full ${!isRecette ? 'bg-destructive hover:bg-destructive/90' : ''}`}
            onClick={() => form.setValue("type", "DEPENSE")}
          >
            Dépense
          </Button>
          <Button
            type="button"
            variant={isRecette ? "default" : "ghost"}
            className={`w-full ${isRecette ? 'bg-success hover:bg-success/90' : ''}`}
            onClick={() => {
              form.setValue("type", "RECETTE")
              form.setValue("categorie", "LOYER")
            }}
          >
            Recette
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date de l'opération</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="montant"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Montant (€)</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" placeholder="Ex: 150.00" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="libelle"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Libellé (ex: Facture artisan plombier)</FormLabel>
              <FormControl>
                <Input placeholder="..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="categorie"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Catégorie</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {isRecette ? (
                      <>
                        <SelectItem value="LOYER">Loyer</SelectItem>
                        <SelectItem value="REMBOURSEMENT">Remboursement</SelectItem>
                        <SelectItem value="APPART_FONDS">Apport de fonds</SelectItem>
                        <SelectItem value="AUTRE">Autre recette</SelectItem>
                      </>
                    ) : (
                      <>
                        <SelectItem value="TRAVAUX">Travaux & Matériaux</SelectItem>
                        <SelectItem value="CHARGE_COPRO">Charges de Copropriété</SelectItem>
                        <SelectItem value="BANQUE">Frais Bancaires / Emprunt</SelectItem>
                        <SelectItem value="IMPOT">Impôts & Taxes</SelectItem>
                        <SelectItem value="ASSURANCE">Assurances</SelectItem>
                        <SelectItem value="GESTION">Frais de gestion</SelectItem>
                        <SelectItem value="AUTRE">Autre dépense</SelectItem>
                      </>
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="bien_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Bien concerné (Optionnel)</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="none">Global (SCI entière)</SelectItem>
                    {biens.map(b => (
                      <SelectItem key={b.id} value={b.id}>{b.nom}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="note"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes supplémentaires</FormLabel>
              <FormControl>
                <Textarea placeholder="Détails de la facture..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex gap-4 pt-4">
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Enregistrement..." : "Ajouter l'opération"}
          </Button>
        </div>
      </form>
    </Form>
  )
}
