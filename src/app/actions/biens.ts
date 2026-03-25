"use server"

import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"

export async function getBiens() {
  try {
    const biens = await prisma.bien.findMany({
      where: { archived: false },
      orderBy: { created_at: 'desc' },
      include: {
        baux: {
          where: { actif: true },
          include: { locataire: true }
        }
      }
    })
    // Formater pour le frontend
    return biens.map((b: any) => ({
      ...b,
      id: b.id.toString(),
      surface: b.surface_m2,
      prix_achat: b.valeur_acquisition,
      date_aquisition: b.date_acquisition,
      baux: b.baux.map((bail: any) => ({
        ...bail,
        locataires: [bail.locataire]
      }))
    }))
  } catch (error) {
    console.error("Erreur récupération biens:", error)
    return []
  }
}

export async function getBien(id: string) {
  try {
    if (id === 'nouveau') return null
    const bien = await prisma.bien.findUnique({
      where: { id: parseInt(id) },
      include: { baux: { include: { locataire: true } } }
    })
    if (!bien) return null
    return {
      ...bien,
      id: bien.id.toString(),
      surface: bien.surface_m2,
      prix_achat: bien.valeur_acquisition,
      date_aquisition: bien.date_acquisition,
      type: bien.type_bien,
    }
  } catch (error) {
    console.error("Erreur récupération d'un bien:", error)
    return null
  }
}

export async function createBien(data: any) {
  try {
    const bien = await prisma.bien.create({
      data: {
        nom: data.nom,
        description: data.description || null,
        type_bien: data.type || "habitation",
        surface_m2: data.surface ? Number(data.surface) : null,
        adresse: `${data.adresse} ${data.code_postal || ''} ${data.ville || ''}`.trim(),
        date_acquisition: data.date_aquisition ? new Date(data.date_aquisition) : null,
        valeur_acquisition: data.prix_achat ? Number(data.prix_achat) : null,
      }
    })
    revalidatePath("/biens")
    return { success: true, id: bien.id.toString() }
  } catch (error) {
    console.error("Erreur création d'un bien:", error)
    return { success: false, error: "Erreur lors de la création du bien" }
  }
}

export async function updateBien(id: string, data: any) {
  try {
    const bien = await prisma.bien.update({
      where: { id: parseInt(id) },
      data: {
        nom: data.nom,
        description: data.description || null,
        type_bien: data.type || "habitation",
        surface_m2: data.surface ? Number(data.surface) : null,
        adresse: data.code_postal ? `${data.adresse} ${data.code_postal} ${data.ville}` : data.adresse,
        date_acquisition: data.date_aquisition ? new Date(data.date_aquisition) : null,
        valeur_acquisition: data.prix_achat ? Number(data.prix_achat) : null,
      }
    })
    revalidatePath("/biens")
    revalidatePath(`/biens/${id}`)
    return { success: true, id: bien.id.toString() }
  } catch (error) {
    console.error("Erreur màj d'un bien:", error)
    return { success: false, error: "Erreur lors de la mise à jour du bien" }
  }
}

export async function deleteBien(id: string) {
  try {
    await prisma.bien.update({
      where: { id: parseInt(id) },
      data: { archived: true }
    })
    revalidatePath("/biens")
    return { success: true }
  } catch (error) {
    console.error("Erreur suppression d'un bien:", error)
    return { success: false, error: "Erreur lors de la suppression" }
  }
}
