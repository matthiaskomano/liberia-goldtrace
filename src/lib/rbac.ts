import { AppRole } from '@/types/roles';

export interface NavItem {
  label: string;
  href: string;
  icon:
    | 'LayoutDashboard'
    | 'MapPin'
    | 'Map'
    | 'Pickaxe'
    | 'Package'
    | 'QrCode'
    | 'ArrowLeftRight'
    | 'BarChart3'
    | 'ShieldCheck';
  roles: AppRole[];
}

export const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: 'LayoutDashboard',
    roles: [
      'super_admin',
      'government_official',
      'cooperative_manager',
      'miner_operator',
      'gold_dealer',
      'auditor',
    ],
  },
  {
    label: 'Mining Sites',
    href: '/sites',
    icon: 'MapPin',
    roles: [
      'super_admin',
      'government_official',
      'cooperative_manager',
      'miner_operator',
      'auditor',
    ],
  },
  {
    label: 'Mining Map',
    href: '/map',
    icon: 'Map',
    roles: ['super_admin', 'government_official', 'cooperative_manager', 'auditor'],
  },
  {
    label: 'Production Records',
    href: '/production',
    icon: 'Pickaxe',
    roles: [
      'super_admin',
      'government_official',
      'cooperative_manager',
      'miner_operator',
      'auditor',
    ],
  },
  {
    label: 'Gold Batches',
    href: '/batches',
    icon: 'Package',
    roles: [
      'super_admin',
      'government_official',
      'cooperative_manager',
      'miner_operator',
      'gold_dealer',
      'auditor',
    ],
  },
  {
    label: 'QR Scanner',
    href: '/scanner',
    icon: 'QrCode',
    roles: [
      'super_admin',
      'government_official',
      'cooperative_manager',
      'gold_dealer',
      'auditor',
    ],
  },
  {
    label: 'Transactions',
    href: '/transactions',
    icon: 'ArrowLeftRight',
    roles: [
      'super_admin',
      'government_official',
      'cooperative_manager',
      'gold_dealer',
      'auditor',
    ],
  },
  {
    label: 'Reports & Analytics',
    href: '/reports',
    icon: 'BarChart3',
    roles: ['super_admin', 'government_official', 'cooperative_manager', 'auditor'],
  },
  {
    label: 'Administration',
    href: '/admin',
    icon: 'ShieldCheck',
    roles: ['super_admin'],
  },
];

export function getNavItemsForRole(role: AppRole): NavItem[] {
  return NAV_ITEMS.filter((item) => item.roles.includes(role));
}