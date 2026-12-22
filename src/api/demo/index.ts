import http from '@/utils/request'

export type DemoRole = 'Bos' | 'Pelaksana'

export interface DemoSession {
  token: string
  token_type: 'Bearer'
  expires_in_minutes: number
  user: {
    user_id: number
    nama: string
    email: string
    role: DemoRole
    company_id: number
    nama_perusahaan: string
    is_demo: true
  }
}

export const DemoAPI = {
  startSession: (role: DemoRole) => http.post<DemoSession>('/api/demo/session', { role }),
  endSession: () =>
    http.delete<{ deleted: boolean }>('/api/demo/session', undefined, {
      suppressGlobalError: true,
      loading: false,
    }),
}
