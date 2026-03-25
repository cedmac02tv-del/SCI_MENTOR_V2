"use server"

import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"

export async function getBaux() {
  try {
    const baux = await prisma.bail.findMany({
      where: { actif: true }, // pas d'archived sur le modele
      orderBy: { created_at: 'desc' },
      include: {
        bien: true,
        locataire: true,
        composantes: true
      }
    })
    
    return baux.map((b: any) => ({
      ...b,
      id: b.id.toString(),
      bien_id: b.bien_id.toString(),
      locataires: b.locataire ? [
        { ...b.locataire, id: b.locataire.id.toString(), nom: b.locataire.nom.split(' ').slice(1).join(' ') || b.locataire.nom, prenom: b.locataire.nom.split(' ')[0] }
      ] : [],
      composantes: b.composantes.map((c: any) => ({
        ...c,
        id: c.id.toString(),
        montant: c.montant_ht,
        type: c.nom.toLowerCase().includes('charge') ? 'CHARGE' : 'REVENU'
      })),
      montant_loyer_hc: b.composantes.filter((c: any) => !c.nom.toLowerCase().includes('charge')).reduce((acc: any, c: any) => acc + c.montant_ht, 0),
      montant_charges: b.composantes.filter((c: any) => c.nom.toLowerCase().includes('charge')).reduce((acc: any, c: any) => acc + c.montant_ht, 0),
      montant_depot_garantie: b.depot_garantie,
      jour_exigibilite: 5, // Default/hardcoded for now as it doesn't exist in schema
      locataire_ids: b.locataire ? [b.locataire.id.toString()] : []
    }))
  } catch (error) {
    console.error("Erreur récupération baux:", error)
    return []
  }
}

export async function getBail(id: string) {
  try {
    if (id === 'nouveau') return null
    const bail = await prisma.bail.findUnique({
      where: { id: parseInt(id) },
      include: {
        bien: true,
        locataire: true,
        composantes: true
      }
    })
    if(!bail) return null
    return {
      ...bail,
      id: bail.id.toString(),
      bien_id: bail.bien_id.toString(),
      locataires: bail.locataire ? [
        { ...bail.locataire, id: bail.locataire.id.toString(), nom: bail.locataire.nom.split(' ').slice(1).join(' ') || bail.locataire.nom, prenom: bail.locataire.nom.split(' ')[0] }
      ] : [],
      composantes: bail.composantes.map((c: any) => ({
        ...c,
        id: c.id.toString(),
        montant: c.montant_ht,
        type: c.nom.toLowerCase().includes('charge') ? 'CHARGE' : 'REVENU'
      })),
      montant_loyer_hc: bail.composantes.filter((c: any) => !c.nom.toLowerCase().includes('charge')).reduce((acc: any, c: any) => acc + c.montant_ht, 0),
      montant_charges: bail.composantes.filter((c: any) => c.nom.toLowerCase().includes('charge')).reduce((acc: any, c: any) => acc + c.montant_ht, 0),
      montant_depot_garantie: bail.depot_garantie,
      jour_exigibilite: 5,
      locataire_ids: bail.locataire ? [bail.locataire.id.toString()] : []
    }
  } catch (error) {
    console.error("Erreur récupération d'un bail:", error)
    return null
  }
}

export async function createBail(data: any) {
  try {
    const locataireId = data.locataire_ids && data.locataire_ids.length > 0 ? parseInt(data.locataire_ids[0]) : null
    
    if(!locataireId) throw new Error("Locataire requis")

    const bail = await prisma.bail.create({
      data: {
        bien_id: parseInt(data.bien_id),
        locataire_id: locataireId,
        type_bail: data.type_bail,
        date_debut: new Date(data.date_debut),
        date_fin: data.date_fin ? new Date(data.date_fin) : null,
        depot_garantie: data.montant_depot_garantie ? Number(data.montant_depot_garantie) : 0,
        actif: data.actif,
        composantes: {
          create: data.composantes.map((c: any) => ({
            nom: c.nom,
            montant_ht: Number(c.montant),
          }))
        }
      }
    })
    revalidatePath("/baux")
    revalidatePath("/biens") 
    return { success: true, id: bail.id.toString() }
  } catch (error) {
    console.error("Erreur création bail:", error)
    return { success: false, error: "Erreur lors de la création" }
  }
}

export async function updateBail(id: string, data: any) {
  try {
    const locataireId = data.locataire_ids && data.locataire_ids.length > 0 ? parseInt(data.locataire_ids[0]) : null
    if(!locataireId) throw new Error("Locataire requis")

    await prisma.bail.update({
      where: { id: parseInt(id) },
      data: {
        composantes: { deleteMany: {} }
      }
    })

    const bail = await prisma.bail.update({
      where: { id: parseInt(id) },
      data: {
        bien_id: parseInt(data.bien_id),
        locataire_id: locataireId,
        type_bail: data.type_bail,
        date_debut: new Date(data.date_debut),
        date_fin: data.date_fin ? new Date(data.date_fin) : null,
        depot_garantie: data.montant_depot_garantie ? Number(data.montant_depot_garantie) : 0,
        actif: data.actif,
        composantes: {
          create: data.composantes.map((c: any) => ({
            nom: c.nom,
            montant_ht: Number(c.montant),
          }))
        }
      }
    })
    revalidatePath("/baux")
    revalidatePath(`/baux/${id}`)
    return { success: true, id: bail.id.toString() }
  } catch (error) {
    console.error("Erreur màj bail:", error)
    return { success: false, error: "Erreur lors de la mise à jour" }
  }
}

export async function deleteBail(id: string) {
  try {
    await prisma.bail.update({
      where: { id: parseInt(id) },
      data: { actif: false }
    })
    revalidatePath("/baux")
    revalidatePath("/biens")
    return { success: true }
  } catch (error) {
    console.error("Erreur suppression bail:", error)
    return { success: false, error: "Erreur lors de la suppression" }
  }
}
