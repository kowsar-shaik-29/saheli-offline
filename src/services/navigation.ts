import {
  Baby,
  CalendarCheck,
  CalendarHeart,
  FileHeart,
  FileText,
  Home,
  LayoutDashboard,
  MessageCircleHeart,
  Pill,
  Settings,
} from 'lucide-react';
import { TranslationDictionary } from './i18n';

export interface NavItemConfig {
  id: keyof TranslationDictionary['nav'];
  path: string;
  icon: typeof Home;
  showInBottomNav: boolean;
}

export const APP_NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'welcome',
    path: '/',
    icon: Home,
    showInBottomNav: false,
  },
  {
    id: 'dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
    showInBottomNav: true,
  },
  {
    id: 'pregnancy',
    path: '/pregnancy',
    icon: Baby,
    showInBottomNav: true,
  },
  {
    id: 'menstrual',
    path: '/menstrual',
    icon: CalendarHeart,
    showInBottomNav: true,
  },
  {
    id: 'medicines',
    path: '/medicines',
    icon: Pill,
    showInBottomNav: false,
  },
  {
    id: 'appointments',
    path: '/appointments',
    icon: CalendarCheck,
    showInBottomNav: false,
  },
  {
    id: 'report',
    path: '/pregnancy/report',
    icon: FileText,
    showInBottomNav: false,
  },
  {
    id: 'records',
    path: '/records',
    icon: FileHeart,
    showInBottomNav: true,
  },
  {
    id: 'assistant',
    path: '/assistant',
    icon: MessageCircleHeart,
    showInBottomNav: true,
  },
  {
    id: 'settings',
    path: '/settings',
    icon: Settings,
    showInBottomNav: false,
  },
];

