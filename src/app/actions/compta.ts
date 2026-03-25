"use server"

import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"

export async function getEcritures(filtreMois?: number, filtreAnnee?: number) {
  try {
    const whereClause: any = {}
    
    if (filtreMois && filtreAnnee) {
      const startOfMonth = new Date(filtreAnnee, filtreMois - 1, 1)
      const endOfMonth = new Date(filtreAnnee, filtreMois, 0)
      whereClause.date = {
        gte: startOfMonth,
        lte: endOfMonth
      }
    }

    const ecrituresDb = await prisma.ecritureComptable.findMany({
      where: whereClause,
      orderBy: { date: 'desc' },
      include: {
        charge: { include: { bien: true } },
        loyer: { include: { bail: { include: { bien: true } } } }
      }
    })
    
    return ecrituresDb.map((e: any) => {
      // Re-mapper pour le composant UI
      const isRecette = e.compte_debit.startsWith('5') && e.compte_credit.startsWith('7') || e.type_operation === 'loyer' || e.type_operation === 'recette'
      const bien = e.charge?.bien || e.loyer?.bail?.bien || null
      
      return {
        id: e.id.toString(),
        date: e.date,
        libelle: e.libelle,
        montant: e.montant,
        type: isRecette ? "RECETTE" : "DEPENSE", // Formattage simple pour UI
        categorie: e.type_operation.toUpperCase(),
        bien: bien ? { nom: bien.nom } : null
      }
    })
  } catch (error) {
    console.error("Erreur récupération écritures:", error)
    return []
  }
}

export async function createEcriture(data: any) {
  try {
    const isRecette = data.type === "RECETTE"
    const compteDebit = isRecette ? "512" : "401"
    const compteCredit = isRecette ? "706" : "512"
    
    let chargeId = null
    
    if (!isRecette && data.bien_id) {
      // Create a Charge linked to the Bien
      const charge = await prisma.charge.create({
        data: {
          date: new Date(data.date),
          categorie: data.categorie,
          description: data.note || data.libelle,
          montant_ht: Number(data.montant),
          montant_ttc: Number(data.montant),
          bien_id: parseInt(data.bien_id)
        }
      })
      chargeId = charge.id
    }

    const ecriture = await prisma.ecritureComptable.create({
      data: {
        date: new Date(data.date),
        libelle: data.libelle,
        montant: Number(data.montant),
        compte_debit: compteDebit,
        compte_credit: compteCredit,
        type_operation: data.categorie.toLowerCase(),
        type_reference: "manuel",
        charge_id: chargeId
      }
    })
    
    revalidatePath("/compta")
    revalidatePath("/") 
    return { success: true, id: ecriture.id.toString() }
  } catch (error) {
    console.error("Erreur création écriture:", error)
    return { success: false, error: "Erreur" }
  }
}

export async function deleteEcriture(id: string) {
  try {
    await prisma.ecritureComptable.delete({ where: { id: parseInt(id) } })
    revalidatePath("/compta")
    revalidatePath("/")
    return { success: true }
  } catch (error) {
    console.error("Erreur sup ecriture:", error)
    return { success: false, error: "Erreur" }
  }
}
