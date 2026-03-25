"use server"

import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"

export async function getLocataires() {
  try {
    const locataires = await prisma.locataire.findMany({
      where: { archived: false },
      orderBy: { nom: 'asc' },
      include: {
        baux: {
          where: { actif: true },
          include: { bien: true }
        }
      }
    })
    return locataires.map((l: any) => ({ ...l, id: l.id.toString() }))
  } catch (error) {
    console.error("Erreur récupération locataires:", error)
    return []
  }
}

export async function getLocataire(id: string) {
  try {
    if (id === 'nouveau') return null
    const locataire = await prisma.locataire.findUnique({
      where: { id: parseInt(id) }
    })
    if(!locataire) return null
    
    // Le prenom était stocké avec le nom dans le formulaire ? Non, le formulaire a prenom et nom.
    // Le schema Prisma a un seul champ "nom". On doit splitter.
    const parts = locataire.nom.split(' ')
    const prenom = parts[0]
    const nom = parts.slice(1).join(' ') || ''
    
    return {
      ...locataire,
      id: locataire.id.toString(),
      prenom,
      nom: nom || locataire.nom // fallback
    }
  } catch (error) {
    console.error("Erreur récupération d'un locataire:", error)
    return null
  }
}

export async function createLocataire(data: any) {
  try {
    const locataire = await prisma.locataire.create({
      data: {
        nom: data.prenom ? `${data.prenom} ${data.nom}` : data.nom,
        email: data.email || null,
        telephone: data.telephone || null,
        adresse: data.adresse || null,
      }
    })
    revalidatePath("/locataires")
    return { success: true, id: locataire.id.toString() }
  } catch (error) {
    console.error("Erreur création locataire:", error)
    return { success: false, error: "Erreur lors de la création" }
  }
}

export async function updateLocataire(id: string, data: any) {
  try {
    const locataire = await prisma.locataire.update({
      where: { id: parseInt(id) },
      data: {
        nom: data.prenom ? `${data.prenom} ${data.nom}` : data.nom,
        email: data.email || null,
        telephone: data.telephone || null,
        adresse: data.adresse || null,
      }
    })
    revalidatePath("/locataires")
    revalidatePath(`/locataires/${id}`)
    return { success: true, id: locataire.id.toString() }
  } catch (error) {
    console.error("Erreur màj locataire:", error)
    return { success: false, error: "Erreur lors de la mise à jour" }
  }
}

export async function deleteLocataire(id: string) {
  try {
    await prisma.locataire.update({
      where: { id: parseInt(id) },
      data: { archived: true }
    })
    revalidatePath("/locataires")
    return { success: true }
  } catch (error) {
    console.error("Erreur suppression locataire:", error)
    return { success: false, error: "Erreur lors de la suppression" }
  }
}
