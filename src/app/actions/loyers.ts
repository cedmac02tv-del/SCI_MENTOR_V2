"use server"

import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"

export async function generateLoyersForMonth(mois: number, annee: number) {
  try {
    const startOfMonth = new Date(annee, mois - 1, 1)
    const endOfMonth = new Date(annee, mois, 0)

    const bauxActifs = await prisma.bail.findMany({
      where: {
        actif: true,
        date_debut: { lte: endOfMonth },
        OR: [
          { date_fin: null },
          { date_fin: { gte: startOfMonth } }
        ]
      },
      include: { composantes: true }
    })

    for (const bail of bauxActifs) {
      // Pour Loyer on regarde `periode`
      const existingLoyer = await prisma.loyer.findFirst({
        where: {
          bail_id: bail.id,
          // on compare juste le mois et l'année
          periode: {
            gte: startOfMonth,
            lte: endOfMonth
          }
        }
      })

      if (!existingLoyer) {
        const montantTotal = bail.composantes.reduce((acc: any, c: any) => acc + c.montant_ht, 0)
        await prisma.loyer.create({
          data: {
            bail_id: bail.id,
            periode: startOfMonth, // Date représentant le mois
            montant_ht: montantTotal,
            montant_tva: 0,
            montant_ttc: montantTotal,
            statut: "a_payer"
          }
        })
      }
    }
  } catch (error) {
    console.error("Erreur génération loyers:", error)
  }
}

export async function getLoyers(mois: number, annee: number) {
  try {
    await generateLoyersForMonth(mois, annee)

    const startOfMonth = new Date(annee, mois - 1, 1)
    const endOfMonth = new Date(annee, mois, 0)

    const loyersDb = await prisma.loyer.findMany({
      where: {
        periode: {
          gte: startOfMonth,
          lte: endOfMonth
        }
      },
      include: {
        bail: {
          include: {
            bien: true,
            locataire: true
          }
        }
      }
    })
    
    // Format frontend
    return loyersDb.map((l: any) => ({
      ...l,
      id: l.id.toString(),
      montant_attendu: l.montant_ttc,
      montant_percu: l.statut === 'paye' ? l.montant_ttc : 0, 
      statut: l.statut.toUpperCase(),
      bail: {
        ...l.bail,
        jour_exigibilite: 5,
        locataires: l.bail.locataire ? [
          { nom: l.bail.locataire.nom }
        ] : []
      }
    }))
  } catch (error) {
    console.error("Erreur récupération loyers:", error)
    return []
  }
}

export async function encaisserLoyer(id: string, montantAttendu?: number) {
  try {
    const loyer = await prisma.loyer.findUnique({ where: { id: parseInt(id) }, include: { bail: true } })
    if (!loyer) return { success: false, error: "Introuvable" }

    await prisma.loyer.update({
      where: { id: parseInt(id) },
      data: {
        statut: "paye",
        date_paiement_complet: new Date()
      }
    })

    // Créer l'Ecriture comptable liée
    if (loyer.bail) {
      await prisma.ecritureComptable.create({
        data: {
          date: new Date(),
          libelle: `Loyer`,
          compte_debit: "512",
          compte_credit: "706",
          montant: loyer.montant_ttc,
          type_operation: "loyer",
          type_reference: "loyer",
          loyer_id: loyer.id,
        }
      })
    }

    revalidatePath("/loyers")
    revalidatePath("/") 
    return { success: true }
  } catch (error) {
    console.error("Erreur encaissement loyer:", error)
    return { success: false, error: "Erreur" }
  }
}
