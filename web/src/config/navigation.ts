import {
  Apple,
  Dumbbell,
  LayoutDashboard,
  LineChart,
  ListChecks,
  Settings,
  Sparkles,
  Trophy,
  User,
  type LucideIcon,
} from 'lucide-react';

export type NavigationDestination = {
  id: string;
  labelKey: string;
  icon: LucideIcon;
  href: string;
  requiresAuth: boolean;
};

export const NAV_DESTINATIONS: NavigationDestination[] = [
  {
    id: 'dashboard',
    labelKey: 'dashboard',
    icon: LayoutDashboard,
    href: '/dashboard',
    requiresAuth: true,
  },
  {
    id: 'workouts',
    labelKey: 'workouts',
    icon: Dumbbell,
    href: '/workouts',
    requiresAuth: true,
  },
  {
    id: 'exercises',
    labelKey: 'exercises',
    icon: ListChecks,
    href: '/exercises',
    requiresAuth: true,
  },
  {
    id: 'aiCoach',
    labelKey: 'aiCoach',
    icon: Sparkles,
    href: '/ai-coach',
    requiresAuth: true,
  },
  {
    id: 'nutrition',
    labelKey: 'nutrition',
    icon: Apple,
    href: '/nutrition',
    requiresAuth: true,
  },
  {
    id: 'analytics',
    labelKey: 'analytics',
    icon: LineChart,
    href: '/analytics',
    requiresAuth: true,
  },
  {
    id: 'challenges',
    labelKey: 'challenges',
    icon: Trophy,
    href: '/challenges',
    requiresAuth: true,
  },
  {
    id: 'profile',
    labelKey: 'profile',
    icon: User,
    href: '/profile',
    requiresAuth: true,
  },
  {
    id: 'settings',
    labelKey: 'settings',
    icon: Settings,
    href: '/settings',
    requiresAuth: true,
  },
];

export const MOBILE_NAV_IDS = [
  'dashboard',
  'workouts',
  'aiCoach',
  'analytics',
  'profile',
] as const;
