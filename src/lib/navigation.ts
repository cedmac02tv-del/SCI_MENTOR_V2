import {
  LayoutDashboard,
  Home,
  Users,
  FileText,
  CreditCard,
  FileSpreadsheet,
  BookOpenText,
  Settings,
} from "lucide-react"

export const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Biens", href: "/biens", icon: Home },
  { name: "Locataires", href: "/locataires", icon: Users },
  { name: "Baux", href: "/baux", icon: FileText },
  { name: "Loyers", href: "/loyers", icon: CreditCard },
  { name: "Charges", href: "/charges", icon: FileSpreadsheet },
  { name: "Comptabilité", href: "/comptabilite", icon: BookOpenText },
]

export const bottomNavItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Biens", href: "/biens", icon: Home },
  { name: "Locataires", href: "/locataires", icon: Users },
  { name: "Loyers", href: "/loyers", icon: CreditCard },
]
