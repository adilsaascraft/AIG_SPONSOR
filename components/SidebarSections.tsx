import {
  Home,
  Users,
  BookOpen,
  LucideIcon,
  FileText,
  Settings,
  ArrowLeftIcon,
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
    icon: ArrowLeftIcon,
    baseUrl: '',
    subtabs: [],
  },
  {
    name: 'Dashboard',
    icon: Home,
    baseUrl: 'dashboard',
    subtabs: [],
  },
  {
    name: 'Registration',
    icon: Users,
    baseUrl: 'registration',
    subtabs: [
      { name: 'Summary', icon: FileText },
      { name: 'Attendee Registrations', icon: Users },
      { name: 'Add Registrations', icon: Users },
    ],
  },
  {
    name: 'Accomodation',
    icon: Users,
    baseUrl: 'accomodation',
    subtabs: [
      { name: 'Summary', icon: FileText },
      { name: 'All Accomodations', icon: FileText },
      { name: 'Add Accomodations', icon: FileText },
      { name: 'Allotted Hotels', icon: FileText },
    ],
  },
  // {
  //   name: 'Travel',
  //   icon: Users,
  //   baseUrl: 'travel',
  //   subtabs: [
  //     { name: 'Summary', icon: FileText },
  //     { name: 'All Travels', icon: FileText },
  //     { name: 'Travel Desk Team', icon: FileText },
  //     { name: 'Reports', icon: FileText },
  //     { name: 'Travel Settings', icon: Settings },
  //   ],
  // },
  // {
  //   name: 'Reports',
  //   icon: Users,
  //   baseUrl: 'reports',
  //   subtabs: [
  //     { name: 'Summary', icon: BookOpen },
  //     { name: 'All Reports', icon: FileText },
  //   ],
  // },
];

export default sideTabs;
