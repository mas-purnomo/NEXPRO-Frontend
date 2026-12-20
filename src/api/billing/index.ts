import http from '@/utils/request'

export interface BillingSubscription {
  id: number
  billing_cycle: 'monthly' | 'annual'
  pelaksana_quota: number
  started_at: string | null
  expires_at: string | null
  status: 'pending_payment' | 'active' | 'expired' | 'cancelled' | 'suspended'
}

export interface BillingInvoice {
  id: number
  invoice_number: string
  issued_at: string
  due_at: string | null
  currency: 'IDR' | 'USD'
  total_amount: number
  subtotal: number
  discount_amount: number
  notes: string | null
  status: string
  billing_cycle: 'monthly' | 'annual'
  period_month: number
  period_year: number
  period_start: string | null
  period_end: string | null
  currency_minor_unit: number
  exchange_rate_idr_per_usd: number | null
  exchange_rate_updated_at: string | null
  base_subtotal_idr: number
  base_discount_amount_idr: number
  base_total_amount_idr: number
  latest_payment_status: string | null
  payment_method: string | null
  payment_reference: string | null
  items: Array<{ item_code: string; description: string; quantity: number; unit_price: number; line_total: number }>
}
export interface BillingMeResponse {
  billing_account_id: number
  user_id: number
  company_id: number
  company_name: string
  subscription: BillingSubscription | null
  pelaksana: {
    active_count: number
    quota: number
  }
  invoices: BillingInvoice[]
}

export interface BillingInvoiceCreateRequest {
  billing_cycle: 'monthly' | 'annual'
  period_month: number
  period_year: number
  currency: 'IDR' | 'USD'
  terms_version?: string
  terms_content_sha256?: string
}

export interface BillingTerms {
  version: string
  status: 'draft' | 'published'
  content: string
  content_sha256: string
}
export const BillingAPI = {
  getCurrentTerms: (): Promise<BillingTerms> => http.get<BillingTerms>('/billing/terms/current'),

  getMyBilling: (): Promise<BillingMeResponse> => http.get<BillingMeResponse>('/billing/me'),

  createInvoice: (payload: BillingInvoiceCreateRequest): Promise<unknown> =>
    http.post<unknown>('/billing/invoices', payload, { suppressGlobalError: true }),

  reportPayment: (
    invoiceId: number,
    payload: { payment_method: string; payment_reference: string }
  ): Promise<{ payment_id: number; status: string }> => http.post(`/billing/invoices/${invoiceId}/payments`, payload),
}
