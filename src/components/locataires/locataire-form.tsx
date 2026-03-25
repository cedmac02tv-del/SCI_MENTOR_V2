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
import { Textarea } from "@/components/ui/textarea"
import { createLocataire, updateLocataire } from "@/app/actions/locataires"

const formSchema = z.object({
  nom: z.string().min(2, { message: "Le nom doit faire au moins 2 caractères" }),
  prenom: z.string().min(2, { message: "Le prénom doit faire au moins 2 caractères" }),
  email: z.string().email({ message: "Email invalide" }).optional().or(z.literal('')),
  telephone: z.string().optional(),
  adresse: z.string().optional(),
})

export function LocataireForm({ initialData }: { initialData?: any }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const defaultValues = initialData || {
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    adresse: "",
  }

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues,
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true)
    try {
      if (initialData?.id) {
        const res = await updateLocataire(initialData.id, values)
        if (res.success) {
          toast.success("Locataire mis à jour")
          router.push("/locataires")
          router.refresh()
        } else {
          toast.error(res.error || "Erreur lors de la mise à jour")
        }
      } else {
        const res = await createLocataire(values)
        if (res.success) {
          toast.success("Locataire ajouté avec succès")
          router.push("/locataires")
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
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-w-xl">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="prenom"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Prénom</FormLabel>
                <FormControl>
                  <Input placeholder="Jean" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="nom"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nom</FormLabel>
                <FormControl>
                  <Input placeholder="Dupont" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input type="email" placeholder="jean.dupont@email.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="telephone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Téléphone</FormLabel>
              <FormControl>
                <Input type="tel" placeholder="06 12 34 56 78" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="adresse"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Adresse actuelle globale (Optionnel)</FormLabel>
              <FormControl>
                <Textarea placeholder="12 rue des lilas, 75001 Paris" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-4 pt-6 border-t">
          <Button 
            variant="outline" 
            type="button"
            onClick={() => router.back()}
          >
            Annuler
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Enregistrement..." : (initialData ? "Mettre à jour" : "Ajouter le locataire")}
          </Button>
        </div>
      </form>
    </Form>
  )
}
