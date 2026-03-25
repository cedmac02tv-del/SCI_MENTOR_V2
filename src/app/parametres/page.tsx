"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold tracking-tight">Paramètres</h1>
        <p className="text-muted-foreground mt-1">Configurez les informations de votre SCI et l'application.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Informations de la SCI</CardTitle>
            <CardDescription>Données légales pour la génération des documents (baux, quittances).</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="sci-nom">Raison Sociale</Label>
              <Input id="sci-nom" defaultValue="Monceau Investissement" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sci-siret">SIRET</Label>
              <Input id="sci-siret" defaultValue="123 456 789 00012" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sci-capital">Capital Social (€)</Label>
              <Input id="sci-capital" type="number" defaultValue="1000" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sci-adresse">Siège Social</Label>
              <Input id="sci-adresse" defaultValue="12 Avenue des Champs, 75008 Paris" />
            </div>
            <div className="pt-2">
              <Button>Enregistrer les modifications</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Comptes Bancaires</CardTitle>
            <CardDescription>IBAN de la SCI pour les virements des locataires.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="iban">IBAN Principal</Label>
              <div className="flex gap-2">
                <Input id="iban" defaultValue="FR76 1234 5678 9012 3456 7890 123" />
                <Button variant="outline">Copier</Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="bic">BIC</Label>
              <Input id="bic" defaultValue="BNPAFRPP" />
            </div>
            <Separator className="my-4" />
            <div className="flex justify-between items-center bg-muted/30 p-4 rounded-lg border">
              <div>
                <h4 className="font-semibold">Synchronisation Bancaire</h4>
                <p className="text-sm text-muted-foreground mt-0.5">Connexion Powens (Optionnel)</p>
              </div>
              <Badge variant="secondary">Prochainement</Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Zone de Danger</CardTitle>
            <CardDescription>Actions irréversibles concernant vos données.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between p-4 border border-destructive/20 bg-destructive/5 rounded-lg">
              <div>
                <h4 className="font-semibold text-destructive">Réinitialiser les données</h4>
                <p className="text-sm text-muted-foreground mt-0.5">Supprime toutes vos écritures, baux et locataires. Conserve votre compte.</p>
              </div>
              <Button variant="destructive" className="w-full sm:w-auto">Effacer les données</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
