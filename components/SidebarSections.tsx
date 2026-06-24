import {
  Users,
  LucideIcon,
  FileText,
  Home,
  LayoutDashboard,
} from 'lucide-react';

interface SideTab {
  name: string;
  icon: LucideIcon;
  baseUrl: string;
  subtabs: { name: string; icon: LucideIcon }[];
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
    subtabs: [
      { name: 'Summary', icon: FileText },
      { name: 'Add Registrations', icon: Users },
    ],
  },
  {
    name: 'Workshop',
    icon: Users,
    baseUrl: 'workshop',
    subtabs: [
      { name: 'Workshop Registrations', icon: Users },
    ],
  },
  {
    name: 'Accomodation',
    icon: Users,
    baseUrl: 'accomodation',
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
    subtabs: [
      { name: 'Summary', icon: FileText },
      { name: 'All Travels', icon: FileText },
      { name: 'Transfered Travels', icon: FileText },
      { name: 'Travel Desk Support', icon: FileText },
    ],
  },
]

export default sideTabs;
