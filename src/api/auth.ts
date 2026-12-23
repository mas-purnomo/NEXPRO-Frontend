import http from '@/utils/request/nexpro'
import authMenuList from '@/assets/json/authMenuList.json'
import authButtonList from '@/assets/json/authButtonList.json'
import type { MenuOptions } from '@/api/system/menu'

export interface ReqLoginForm {
  email: string
  password: string
}

export interface ReqRegisterBos {
  nama: string
  email: string
  password: string
  nama_perusahaan: string
}

export interface ResLogin {
  token: string
  token_type: string
  user: {
    user_id: number
    nama: string
    email: string
    role: string
    company_id: number | null
    nama_perusahaan: string
  }
}

export interface ResAuthButtons {
  [key: string]: string[]
}

export interface ReqValidatePelaksanaInvitation {
  token: string
}

export interface ReqActivatePelaksanaInvitation {
  token: string
  password: string
}

export interface ResPelaksanaInvitationValidation {
  valid: boolean
  nama: string
  email: string
  kode_pelaksana: string
  nama_perusahaan: string
  expires_at: string
}

export interface ResActivatePelaksanaInvitation {
  user_id: number
  nama: string
  email: string
  role: string
  company_id: number
  kode_pelaksana: string
}

export const AuthApi = {
  me: async (): Promise<{
    user_id: number
    nama: string
    email: string
    role: string
    company_id: number | null
    is_demo?: boolean
  }> => {
    return await http.get('/api/auth/me')
  },
  login: async (params: ReqLoginForm): Promise<ResLogin> => {
    const response = await http.post<ResLogin>('/api/auth/login', params)
    return response
  },

  registerBos: async (params: ReqRegisterBos) => {
    return await http.post('/api/auth/register', params)
  },

  getAuthMenuList: async (): Promise<MenuOptions[]> => {
    return (Array.isArray(authMenuList.data) ? authMenuList.data : [authMenuList.data]) as MenuOptions[]
  },

  getAuthButtonList: async (): Promise<ResAuthButtons> => {
    return authButtonList.data as ResAuthButtons
  },

  validatePelaksanaInvitation: (params: ReqValidatePelaksanaInvitation) =>
    http.post<ResPelaksanaInvitationValidation>('/api/auth/pelaksana-invitation/validate', params),
  activatePelaksanaInvitation: (params: ReqActivatePelaksanaInvitation) =>
    http.post<ResActivatePelaksanaInvitation>('/api/auth/pelaksana-invitation/activate', params),

  logout: async (): Promise<void> => {
    return
  },
}
