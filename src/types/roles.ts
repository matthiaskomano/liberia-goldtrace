export type AppRole =
  | 'super_admin'
  | 'government_official'
  | 'cooperative_manager'
  | 'miner_operator'
  | 'gold_dealer'
  | 'auditor';

export const ROLE_LABELS: Record<AppRole, string> = {
  super_admin: 'Super Administrator',
  government_official: 'Government Official',
  cooperative_manager: 'Mining Cooperative Manager',
  miner_operator: 'Miner / Site Operator',
  gold_dealer: 'Licensed Gold Dealer',
  auditor: 'Auditor (Read-Only)',
};

export const ROLE_DEFAULT_ROUTE: Record<AppRole, string> = {
  super_admin: '/dashboard',
  government_official: '/dashboard',
  cooperative_manager: '/dashboard',
  miner_operator: '/production',
  gold_dealer: '/transactions',
  auditor: '/reports',
};