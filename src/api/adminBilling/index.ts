import http from '@/utils/request'

export interface AdminInvoice {
  id: number
  invoice_number: string
  billing_account_id: number
  company_id: number
  company_name: string
  bos_name: string
  bos_email: string
  issued_at: string
  due_at: string | null
  currency: 'IDR' | 'USD'
  total_amount: number
  currency_minor_unit: number
  status: string
  billing_cycle: 'monthly' | 'annual'
  period_month: number | null
  period_year: number | null
  period_start: string | null
  period_end: string | null
  base_total_amount_idr: number | null
  latest_payment_status: string | null
  payment_method: string | null
  payment_reference: string | null
}

export interface AdminCustomer {
  company_id: number
  company_name: string
  company_status: string
  created_at: string
  bos: { user_id: number; name: string; email: string }
  billing_account_id: number | null
  subscription_status: string | null
  invoice_count: number
  paid_revenue_idr: number
}

export interface AdminSubscription {
  id: number
  billing_account_id: number
  company_id: number
  company_name: string
  bos_name: string
  bos_email: string
  billing_cycle: 'monthly' | 'annual'
  pelaksana_quota: number
  started_at: string | null
  expires_at: string | null
  status: string
  created_at: string
}

export interface AdminSummary {
  customer_count: number
  pending_request_count: number
  active_subscription_count: number
  unpaid_invoice_count: number
  paid_revenue_idr: number
  commission_rate_percent: number | null
  commission_total_idr: number | null
}

export interface AdminCommissionSummary {
  period: 'all_time'
  commission_rate_percent: number | null
  paid_revenue_idr: number
  commission_total_idr: number | null
  effective_rate_percent?: number
  scheduled_rate_percent?: number | null
  scheduled_effective_from?: string | null
  customers: Array<{
    company_id: number
    company_name: string
    paid_invoice_count: number
    paid_revenue_idr: number
    commission_amount_idr: number
  }>
}

export const AdminBillingAPI = {
  dashboard: (): Promise<{ summary: AdminSummary }> => http.get('/billing/admin/dashboard'),
  customers: (): Promise<{ total: number; customers: AdminCustomer[] }> => http.get('/billing/admin/customers'),
  requests: (): Promise<{ total: number; requests: AdminInvoice[] }> => http.get('/billing/admin/requests'),
  subscriptions: (): Promise<{ total: number; subscriptions: AdminSubscription[] }> =>
    http.get('/billing/admin/subscriptions'),
  invoices: (): Promise<{ total: number; invoices: AdminInvoice[] }> => http.get('/billing/admin/invoices'),
  verifyInvoice: (
    invoiceId: number,
    payload: { decision: 'verified' | 'rejected'; payment_method: string; payment_reference: string; notes?: string }
  ): Promise<{ invoice_number: string; subscription_activated: boolean }> =>
    http.post(`/billing/admin/invoices/${invoiceId}/verify`, payload),
  commission: (): Promise<AdminCommissionSummary> => http.get('/billing/admin/commission'),
  setCommissionRate: (
    commission_rate_percent: number
  ): Promise<{ commission_rate_percent: number; effective_from: string }> =>
    http.put('/billing/admin/commission-rate', { commission_rate_percent }),
}
