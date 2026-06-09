export interface ModuleInfo {
  title: string;
  depends: string[];
  app?: string;
  installed: boolean;
}

export interface ModuleDetail {
  key: string;
  title: string;
  icon?: string;
  color?: string;
  depends: string[];
  app?: string;
  installed: boolean;
  features: Record<string, FeatureInfo>;
  onboarding: OnboardingStep[];
  settings: SettingDef[];
}

export interface FeatureInfo {
  label: string;
  route: string;
  icon: string;
  enabled?: boolean;
}

export interface OnboardingStep {
  step: string;
  title: string;
  description: string;
  completed?: boolean;
}

export interface SettingDef {
  key: string;
  label: string;
  type: string;
  options?: string;
}

export interface AccountNode {
  name: string;
  account_name: string;
  account_number?: string;
  root_type: string;
  is_group: number;
  balance?: number;
  children?: AccountNode[];
}

export interface TrialBalanceRow {
  account: string;
  account_name: string;
  root_type: string;
  debit: number;
  credit: number;
  balance: number;
}

export interface BalanceSheetData {
  assets: { accounts: TrialBalanceRow[]; total: number };
  liabilities: { accounts: TrialBalanceRow[]; total: number };
  equity: { accounts: TrialBalanceRow[]; total: number };
}

export interface PnLData {
  income: { accounts: TrialBalanceRow[]; total: number };
  expenses: { accounts: TrialBalanceRow[]; total: number };
  net_profit: number;
}

export interface Customer {
  name: string;
  customer_name: string;
  customer_type: string;
  tax_id: string;
  email: string;
  phone: string;
}

export interface SalesInvoice {
  name: string;
  customer: string;
  posting_date: string;
  grand_total: number;
  status: string;
  docstatus: number;
}

export interface JournalEntry {
  name: string;
  posting_date: string;
  entry_type: string;
  total_debit: number;
  total_credit: number;
  docstatus: number;
}

export interface PaymentEntry {
  name: string;
  party: string;
  party_type: string;
  paid_amount: number;
  posting_date: string;
  payment_type: string;
  docstatus: number;
  reference_no?: string;
}

export interface FiscalYear {
  name: string;
  year: string;
  year_start_date: string;
  year_end_date: string;
  is_short_year?: number;
}

export interface COATemplate {
  key: string;
  title: string;
  currency: string;
  vat_rate?: number;
}

export interface AppWindow {
  id: string;
  title: string;
  doctype?: string;
  type: string;
  description?: string;
  fields: string[];
  reports: AppReport[];
  linked_windows?: string[];
}

export interface AppReport {
  id: string;
  title: string;
  route: string;
}

export interface DashboardWidget {
  type: string;
  title: string;
  endpoint: string;
}

export interface AppDashboard {
  id: string;
  title: string;
  description?: string;
  widgets: DashboardWidget[];
}

export interface ModuleWorkspace {
  icon: string;
  color: string;
  windows: AppWindow[];
  dashboards: AppDashboard[];
}

export interface KPIValue {
  value: number;
  label: string;
  currency?: string;
  positive?: boolean;
}

export interface ARBucket {
  buckets: Record<string, any[]>;
  totals: Record<string, number>;
  grand_total: number;
}

export interface Company {
  name: string;
  company_name: string;
  company_abbr: string;
  domain?: string;
  country?: string;
  default_currency?: string;
  coa_template?: string;
  fiscal_year_start?: string;
  fiscal_year_end?: string;
  enable_accounting?: number;
  phone?: string;
  email?: string;
  website?: string;
}

export interface Branch {
  name: string;
  branch_name: string;
  company: string;
  branch_code?: string;
  is_active?: number;
  branch_type?: string;
  manager?: string;
  phone?: string;
  address?: string;
  email?: string;
  city?: string;
  country?: string;
}

export interface Employee {
  name: string;
  employee_id: string;
  first_name: string;
  last_name?: string;
  full_name?: string;
  branch?: string;
  department?: string;
  designation?: string;
  date_of_joining?: string;
  status?: string;
  phone?: string;
  email?: string;
}

export interface Account {
  name: string;
  account_name: string;
  account_number?: string;
  root_type?: string;
  account_type?: string;
  parent_account?: string;
  is_group?: number;
  balance?: number;
}

export interface ErpgModule {
  title: string;
  icon: string;
  color: string;
  installed: boolean;
}

export interface DashboardKPI {
  value: number;
  label: string;
  currency?: string;
}
