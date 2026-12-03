import authMenuList from '@/assets/json/authMenuList.json'
import authButtonList from '@/assets/json/authButtonList.json'

interface UserInfo {
  id: string
  username: string
  email: string
  phone: string
  avatar: string
}

interface ResAuthButtons {
  [key: string]: string[]
}

type MenuOptions = import('@/api/system/menu').MenuOptions

export const AccountAPI = {
  getUserInfo: async (): Promise<UserInfo> => ({
    id: 'preview',
    username: localStorage.getItem('userCode') || 'preview',
    email: '',
    phone: '',
    avatar: '',
  }),

  getUserMenu: async (): Promise<MenuOptions[]> => {
    return (Array.isArray(authMenuList.data) ? authMenuList.data : [authMenuList.data]) as MenuOptions[]
  },

  getUserButtons: async (): Promise<ResAuthButtons> => {
    return authButtonList.data as ResAuthButtons
  },
}
