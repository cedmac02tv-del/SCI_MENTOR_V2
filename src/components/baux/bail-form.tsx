"use client"

import { useForm, useFieldArray } from "react-hook-form"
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
  FormDescription,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import { Plus, Trash2 } from "lucide-react"
import { createBail, updateBail } from "@/app/actions/baux"

const composanteSchema = z.object({
  id: z.string().optional(),
  nom: z.string().min(2, "Nom requis"),
  montant: z.coerce.number().min(0, "Montant invalide"),
  type: z.enum(["REVENU", "CHARGE", "AUTRE"]),
})

const formSchema = z.object({
  bien_id: z.string().min(1, "Veuillez sélectionner un bien"),
  locataire_ids: z.array(z.string()).min(1, "Veuillez sélectionner au moins un locataire"),
  type_bail: z.string().min(1, "Type de bail requis"),
  date_debut: z.string().min(1, "Date de début requise"),
  date_fin: z.string().optional().or(z.literal('')),
  montant_loyer_hc: z.coerce.number().min(0),
  montant_charges: z.coerce.number().min(0),
  montant_depot_garantie: z.coerce.number().optional().or(z.literal('')),
  jour_exigibilite: z.coerce.number().min(1).max(31),
  frequence_paiement: z.string(),
  mode_paiement: z.string().optional(),
  actif: z.boolean().default(true),
  composantes: z.array(composanteSchema).min(1, "Au moins une composante (ex: Loyer de base) est requise")
})

export function BailForm({ 
  initialData, 
  biens, 
  locataires 
}: { 
  initialData?: any, 
  biens: any[], 
  locataires: any[] 
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const defaultValues = (initialData ? {
    ...initialData,
    date_debut: initialData.date_debut?.split('T')[0] || "",
    date_fin: initialData.date_fin?.split('T')[0] || "",
    locataire_ids: initialData.locataires.map((l: any) => l.id),
    composantes: initialData.composantes
  } : {
    bien_id: "",
    locataire_ids: [],
    type_bail: "NU",
    date_debut: new Date().toISOString().split('T')[0],
    date_fin: "",
    montant_loyer_hc: 0,
    montant_charges: 0,
    montant_depot_garantie: 0,
    jour_exigibilite: 5,
    frequence_paiement: "MENSUEL",
    mode_paiement: "VIREMENT",
    actif: true,
    composantes: [
      { nom: "Loyer principal HC", montant: 0, type: "REVENU" },
      { nom: "Provisions pour charges", montant: 0, type: "CHARGE" }
    ]
  }) as z.infer<typeof formSchema>

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema) as any,
    defaultValues,
  })

  // Dynamic Array for Composantes
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "composantes",
  })

  // Autofill total rent and charges based on composantes
  const watchComposantes = form.watch("composantes")
  
  // Calculate totals whenever composantes change
  const recalculateTotals = () => {
    let totRevenu = 0
    let totCharge = 0
    watchComposantes.forEach(c => {
      const m = Number(c.montant) || 0
      if (c.type === "REVENU") totRevenu += m
      if (c.type === "CHARGE") totCharge += m
    })
    form.setValue("montant_loyer_hc", totRevenu)
    form.setValue("montant_charges", totCharge)
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true)
    try {
      if (initialData?.id) {
        const res = await updateBail(initialData.id, values)
        if (res.success) {
          toast.success("Bail mis à jour")
          router.push("/baux")
          router.refresh()
        } else {
          toast.error(res.error || "Erreur lors de la mise à jour")
        }
      } else {
        const res = await createBail(values)
        if (res.success) {
          toast.success("Bail créé avec succès")
          router.push("/baux")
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
      <form onSubmit={form.handleSubmit(onSubmit as any)} className="space-y-8 max-w-3xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Section 1: Acteurs et Type */}
          <div className="space-y-6 md:col-span-2">
            <h3 className="text-lg font-medium border-b pb-2">Contrat & Acteurs</h3>
            
            <FormField
              control={form.control}
              name="bien_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bien loué</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionnez un bien" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {biens.map(b => (
                        <SelectItem key={b.id} value={b.id}>{b.nom} ({b.surface}m²)</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="locataire_ids"
              render={() => (
                <FormItem>
                  <div className="mb-4">
                    <FormLabel className="text-base">Locataire(s)</FormLabel>
                    <FormDescription>
                      Sélectionnez un ou plusieurs locataires (colocation).
                    </FormDescription>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-4 border rounded-md bg-muted/20">
                    {locataires.map((loc) => (
                      <FormField
                        key={loc.id}
                        control={form.control}
                        name="locataire_ids"
                        render={({ field }) => {
                          return (
                            <FormItem
                              key={loc.id}
                              className="flex flex-row items-start space-x-3 space-y-0"
                            >
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(loc.id)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([...field.value, loc.id])
                                      : field.onChange(
                                          field.value?.filter(
                                            (value) => value !== loc.id
                                          )
                                        )
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="font-normal cursor-pointer">
                                {loc.prenom} {loc.nom}
                              </FormLabel>
                            </FormItem>
                          )
                        }}
                      />
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="type_bail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type de Bail</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="NU">Vide (Nu)</SelectItem>
                        <SelectItem value="MEUBLE">Meublé</SelectItem>
                        <SelectItem value="COMMERCIAL">Commercial</SelectItem>
                        <SelectItem value="PROFESSIONNEL">Professionnel</SelectItem>
                        <SelectItem value="SAISONNIER">Saisonnier</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="actif"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm mt-3">
                    <div className="space-y-0.5">
                      <FormLabel>Bail Actif</FormLabel>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Section 2: Dates et Paiement */}
          <div className="space-y-6 md:col-span-2">
            <h3 className="text-lg font-medium border-b pb-2">Conditions de Paiement</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="date_debut"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date de début</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="date_fin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date de fin (Optionnel)</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="jour_exigibilite"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Jour du mois exigible</FormLabel>
                    <FormControl>
                      <Input type="number" min={1} max={31} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="frequence_paiement"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fréquence</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="MENSUEL">Mensuel</SelectItem>
                        <SelectItem value="TRIMESTRIEL">Trimestriel</SelectItem>
                        <SelectItem value="ANNUEL">Annuel</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="mode_paiement"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Moyen de paiement</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="VIREMENT">Virement</SelectItem>
                        <SelectItem value="PRELEVEMENT">Prélèvement</SelectItem>
                        <SelectItem value="CHEQUE">Chèque</SelectItem>
                        <SelectItem value="ESPECES">Espèces</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="montant_depot_garantie"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dépôt de garantie (€) encaissé</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Section 3: Composantes (Loyer, Charges...) */}
          <div className="space-y-6 md:col-span-2 border rounded-xl p-4 bg-slate-50/50 dark:bg-background/40">
            <div className="flex items-center justify-between border-b pb-2">
              <div>
                <h3 className="text-lg font-medium">Composantes Financières</h3>
                <p className="text-sm text-muted-foreground mt-1">Loyer de base, provisions, forfaits divers.</p>
              </div>
              <Button 
                type="button" 
                variant="outline" 
                size="sm"
                onClick={() => append({ nom: "", montant: 0, type: "REVENU" })}
              >
                <Plus className="h-4 w-4 mr-2" /> Ajouter Ligne
              </Button>
            </div>

            <div className="space-y-4">
              {fields.map((field, index) => (
                <div key={field.id} className="flex flex-col sm:flex-row gap-3 items-start sm:items-end bg-card p-3 rounded-lg border">
                  <div className="flex-1 w-full space-y-2">
                    <FormField
                      control={form.control}
                      name={`composantes.${index}.nom`}
                      render={({ field }) => (
                        <FormItem>
                          {index === 0 && <FormLabel>Libellé</FormLabel>}
                          <FormControl>
                            <Input placeholder="Ex: Loyer HC, Provisions Eau..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="w-full sm:w-32 space-y-2">
                    <FormField
                      control={form.control}
                      name={`composantes.${index}.montant`}
                      render={({ field }) => (
                        <FormItem>
                          {index === 0 && <FormLabel>Montant (€)</FormLabel>}
                          <FormControl>
                            <Input type="number" step="0.01" {...field} onBlur={recalculateTotals} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="w-full sm:w-40 space-y-2">
                    <FormField
                      control={form.control}
                      name={`composantes.${index}.type`}
                      render={({ field }) => (
                        <FormItem>
                          {index === 0 && <FormLabel>Type</FormLabel>}
                          <Select onValueChange={(val) => { field.onChange(val); recalculateTotals(); }} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger><SelectValue /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="REVENU">Revenu (Loyer)</SelectItem>
                              <SelectItem value="CHARGE">Charge</SelectItem>
                              <SelectItem value="AUTRE">Autre</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className={index === 0 ? "pb-0.5" : ""}>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:bg-destructive/10"
                      onClick={() => {
                        remove(index)
                        setTimeout(recalculateTotals, 100)
                      }}
                      disabled={fields.length === 1}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {/* Resume / Totals */}
            <div className="bg-primary/10 p-4 rounded-lg flex justify-between items-center mt-6">
              <span className="font-semibold text-primary">Total Mensuel Estimé :</span>
              <div className="text-xl font-bold">
                {form.watch("montant_loyer_hc") + form.watch("montant_charges")} €
              </div>
            </div>
            {/* Champs cachés mais maintenus par react-hook-form */}
            <input type="hidden" {...form.register("montant_loyer_hc")} />
            <input type="hidden" {...form.register("montant_charges")} />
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
          <Button type="submit" disabled={loading} size="lg" className="px-8">
            {loading ? "Enregistrement..." : (initialData ? "Mettre à jour le bail" : "Créer le bail")}
          </Button>
        </div>
      </form>
    </Form>
  )
}
