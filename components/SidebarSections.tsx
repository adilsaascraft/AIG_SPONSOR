import {
  Users,
  LucideIcon,
  FileText,
  Home,
  LayoutDashboard,
} from 'lucide-react'

export interface SideTab {
  name: string
  icon: LucideIcon
  baseUrl: string
  quotaKey?: 'accommodation' | 'travel' | 'registration' | 'workshop'
  subtabs: { name: string; icon: LucideIcon }[]
}

const sideTabs: SideTab[] = [
  {
    name: 'Home',
    icon: Home,
    baseUrl: '',
    subtabs: [],
  },

  {
    name: 'Dashboard',
    icon: LayoutDashboard,
    baseUrl: 'dashboard',
    subtabs: [],
  },

  {
    name: 'Registration',
    icon: Users,
    baseUrl: 'registration',
    quotaKey: 'registration',
    subtabs: [
      { name: 'Summary', icon: FileText },
      { name: 'Add Registrations', icon: Users },
    ],
  },

  {
    name: 'Workshop',
    icon: Users,
    baseUrl: 'workshop',
    quotaKey: 'workshop',
    subtabs: [{ name: 'Workshop Registrations', icon: Users }],
  },

  {
    name: 'Accommodation',
    icon: Users,
    baseUrl: 'accomodation',
    quotaKey: 'accommodation',
    subtabs: [
      { name: 'Summary', icon: FileText },
      { name: 'Add Accomodations', icon: FileText },
      { name: 'Transfered Accomodations', icon: FileText },
      { name: 'Allotted Hotels', icon: FileText },
    ],
  },

  {
    name: 'Travel',
    icon: Users,
    baseUrl: 'travel',
    quotaKey: 'travel',
    subtabs: [
      { name: 'Summary', icon: FileText },
      { name: 'All Travels', icon: FileText },
      { name: 'Transfered Travels', icon: FileText },
      { name: 'Travel Desk Support', icon: FileText },
    ],
  },
]

export default sideTabs
