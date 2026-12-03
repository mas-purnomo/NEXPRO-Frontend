import http from '@/utils/request'
import authMenuList from '@/assets/json/authMenuList.json'
import authButtonList from '@/assets/json/authButtonList.json'
import type { MenuOptions } from '@/api/system/menu'

export interface ReqLoginForm {
  email: string
  password: string
}

export interface ResLogin {
  token: string
  token_type: string
  user: {
    user_id: number
    nama: string
    email: string
    role: string
    company_id: number
    nama_perusahaan: string
  }
}

export interface ResAuthButtons {
  [key: string]: string[]
}

export const AuthApi = {
  me: async (): Promise<{
    user_id: number
    nama: string
    email: string
    role: string
    company_id: number
  }> => {
    return await http.get('/auth/me')
  },
  login: async (params: ReqLoginForm): Promise<ResLogin> => {
    const response = await http.post<ResLogin>('/auth/login', undefined, { params })
    return response
  },

  getAuthMenuList: async (): Promise<MenuOptions[]> => {
    return (Array.isArray(authMenuList.data) ? authMenuList.data : [authMenuList.data]) as MenuOptions[]
  },

  getAuthButtonList: async (): Promise<ResAuthButtons> => {
    return authButtonList.data as ResAuthButtons
  },

  logout: async (): Promise<void> => {
    return
  },
}
