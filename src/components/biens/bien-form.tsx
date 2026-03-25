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
import { createBien, updateBien } from "@/app/actions/biens"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

const formSchema = z.object({
  nom: z.string().min(2, { message: "Le nom doit faire au moins 2 caractères" }),
  description: z.string().optional(),
  type: z.string().min(1, { message: "Veuillez sélectionner un type" }),
  surface: z.coerce.number().min(1, { message: "Surface invalide" }),
  adresse: z.string().min(5, { message: "Adresse requise" }),
  code_postal: z.string().min(4, { message: "Code postal requis" }),
  ville: z.string().min(2, { message: "Ville requise" }),
  date_aquisition: z.string().optional(),
  prix_achat: z.coerce.number().optional().or(z.literal('')),
  frais_notaire: z.coerce.number().optional().or(z.literal('')),
  loyer_reference: z.coerce.number().optional().or(z.literal('')),
})

export function BienForm({ initialData }: { initialData?: any }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const defaultValues = initialData || {
    nom: "",
    description: "",
    type: "APPARTEMENT",
    surface: "",
    adresse: "",
    code_postal: "",
    ville: "",
    date_aquisition: "",
    prix_achat: "",
    frais_notaire: "",
    loyer_reference: ""
  }

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      ...defaultValues,
      date_aquisition: defaultValues.date_aquisition ? new Date(defaultValues.date_aquisition).toISOString().split('T')[0] : ""
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true)
    console.log(values)
    try {
      if (initialData?.id) {
        const res = await updateBien(initialData.id, values)
        if (res.success) {
          toast.success("Bien mis à jour avec succès")
          router.push("/biens")
          router.refresh()
        } else {
          toast.error(res.error || "Erreur lors de la mise à jour")
        }
      } else {
        const res = await createBien(values)
        if (res.success) {
          toast.success("Bien ajouté avec succès")
          router.push("/biens")
          router.refresh()
        } else {
          toast.error(res.error || "Erreur lors de la création")
        }
      }
    } catch (error) {
      toast.error("Une erreur inattendue est survenue")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit as any)} className="space-y-6 max-w-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-6 md:col-span-2">
            <h3 className="text-lg font-medium border-b pb-2">Informations Générales</h3>
            <FormField
              control={form.control}
              name="nom"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom du bien (ex: Monceau T3)</FormLabel>
                  <FormControl>
                    <Input placeholder="Appartement Monceau..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Choisir un type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="APPARTEMENT">Appartement</SelectItem>
                        <SelectItem value="MAISON">Maison</SelectItem>
                        <SelectItem value="STUDIO">Studio</SelectItem>
                        <SelectItem value="GARAGE">Garage / Parking</SelectItem>
                        <SelectItem value="LOCAL_COMMERCIAL">Local Commercial</SelectItem>
                        <SelectItem value="AUTRE">Autre</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="surface"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Surface (m²)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (optionnelle)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Peintures refaites en 2024..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="space-y-6 md:col-span-2">
            <h3 className="text-lg font-medium border-b pb-2">Localisation</h3>
            <FormField
              control={form.control}
              name="adresse"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Adresse</FormLabel>
                  <FormControl>
                    <Input placeholder="12 rue de la Paix" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="code_postal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Code Postal</FormLabel>
                    <FormControl>
                      <Input placeholder="75001" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="ville"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ville</FormLabel>
                    <FormControl>
                      <Input placeholder="Paris" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <div className="space-y-6 md:col-span-2">
            <h3 className="text-lg font-medium border-b pb-2">Données Financières (Optionnel)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="date_aquisition"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date d'acquisition</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="loyer_reference"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Loyer de référence (€)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="prix_achat"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prix d'achat (€)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="frais_notaire"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Frais de notaire (€)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-4 pt-6 border-t">
          <Button 
            variant="outline" 
            type="button"
            onClick={() => router.back()}
          >
            Annuler
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Enregistrement..." : (initialData ? "Mettre à jour" : "Ajouter le bien")}
          </Button>
        </div>
      </form>
    </Form>
  )
}
