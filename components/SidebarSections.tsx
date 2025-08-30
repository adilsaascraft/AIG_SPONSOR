import {
  Home,
  Users,
  BookOpen,
  LucideIcon,
  FileText,
  Settings,
} from 'lucide-react'

interface SideTab {
  name: string
  icon: LucideIcon
  baseUrl: string
  subtabs: { name: string; icon: LucideIcon }[]
}

const sideTabs: SideTab[] = [
  { name: 'Dashboard', icon: Home, baseUrl: 'dashboard', subtabs: [] },
  {
    name: 'Registration',
    icon: Users,
    baseUrl: 'registration',
    subtabs: [
      { name: 'Summary', icon: FileText },
      { name: 'Attendee Registrations', icon: Users },
    ],
  },
  {
    name: 'Accomodation',
    icon: Users,
    baseUrl: 'accomodation',
    subtabs: [
      { name: 'Summary', icon: FileText },
      { name: 'All Registrations', icon: FileText },
    ],
  },
  {
    name: 'Travel',
    icon: Users,
    baseUrl: 'travel',
    subtabs: [
      { name: 'Summary', icon: FileText },
      { name: 'All Travels', icon: FileText },
      { name: 'Travel Desk Team', icon: FileText },
      { name: 'Reports', icon: FileText },
      { name: 'Travel Settings', icon: Settings },
    ],
  },
  {
    name: 'Reports',
    icon: Users,
    baseUrl: 'reports',
    subtabs: [
      { name: 'Summary', icon: BookOpen },
      { name: 'All Reports', icon: FileText },
    ],
  },
]

export default sideTabs
