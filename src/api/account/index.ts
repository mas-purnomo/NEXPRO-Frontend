import authMenuList from '@/assets/json/authMenuList.json'
import adminMenuList from '@/assets/json/adminMenuList.json'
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

  getUserMenu: async (role?: string, isDemo = false): Promise<MenuOptions[]> => {
    const source = role === 'Administrator' ? adminMenuList : authMenuList
    const menus = (Array.isArray(source.data) ? source.data : [source.data]) as MenuOptions[]
    const filterDemoUnsafeMenus = (items: MenuOptions[]): MenuOptions[] =>
      items
        .filter(item => item.name !== 'demoAplikasi' && !(isDemo && item.name === 'billing'))
        .map(item => ({
          ...item,
          ...(item.children ? { children: filterDemoUnsafeMenus(item.children) } : {}),
        }))

    return filterDemoUnsafeMenus(menus)
  },

  getUserButtons: async (): Promise<ResAuthButtons> => {
    return authButtonList.data as ResAuthButtons
  },
}
