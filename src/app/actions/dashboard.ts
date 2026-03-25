"use server"

import { prisma } from "@/lib/prisma"
import { startOfMonth, endOfMonth, subMonths, format } from "date-fns"
import { fr } from "date-fns/locale"

export async function getDashboardData() {
  const now = new Date()
  const debutMois = startOfMonth(now)
  const finMois = endOfMonth(now)

  try {
    // 1. Revenus du mois (loyers payés)
    const loyersMois = await prisma.loyer.findMany({
      where: {
        periode: { gte: debutMois, lte: finMois },
        statut: "paye"
      }
    })
    const revenusMensuels = loyersMois.reduce((acc: number, l: any) => acc + Number(l.montant_ttc), 0)

    // 2. Charges du mois
    const chargesMois = await prisma.charge.findMany({
      where: {
        date: { gte: debutMois, lte: finMois }
      }
    })
    const chargesMensuelles = chargesMois.reduce((acc: number, c: any) => acc + Number(c.montant_ttc), 0)

    // 3. Taux d'occupation
    const totalBiens = await prisma.bien.count({ where: { archived: false } })
    const bauxActifs = await prisma.bail.count({ where: { actif: true } })
    const tauxOccupation = totalBiens > 0 ? Math.round((bauxActifs / totalBiens) * 100) : 0

    // 4. Loyers impayés (tous les loyers passés non payés)
    const impayes = await prisma.loyer.findMany({
      where: {
        statut: "a_payer",
        periode: { lt: debutMois }
      }
    })
    const loyersImpayes = impayes.reduce((acc: number, l: any) => acc + Number(l.montant_ttc), 0)

    // 5. Alertes récentes
    const alertes = await prisma.alerte.findMany({
      where: { lue: false },
      orderBy: { created_at: 'desc' },
      take: 5
    })

    // 6. Graphique 12 mois
    const chartData = []
    for (let i = 11; i >= 0; i--) {
      const monthStart = startOfMonth(subMonths(now, i))
      const monthEnd = endOfMonth(subMonths(now, i))

      const loyers = await prisma.loyer.findMany({
        where: { periode: { gte: monthStart, lte: monthEnd }, statut: "paye" }
      })
      const charges = await prisma.charge.findMany({
        where: { date: { gte: monthStart, lte: monthEnd } }
      })

      chartData.push({
        mois: format(monthStart, 'MMM', { locale: fr }),
        revenus: loyers.reduce((acc: number, l: any) => acc + Number(l.montant_ttc), 0),
        charges: charges.reduce((acc: number, c: any) => acc + Number(c.montant_ttc), 0),
      })
    }

    return {
      revenusMensuels,
      chargesMensuelles,
      tauxOccupation,
      loyersImpayes,
      alertes,
      chartData
    }
  } catch (error) {
    console.error("Erreur Dashboard:", error)
    return {
      revenusMensuels: 0,
      chargesMensuelles: 0,
      tauxOccupation: 0,
      loyersImpayes: 0,
      alertes: [],
      chartData: []
    }
  }
}
