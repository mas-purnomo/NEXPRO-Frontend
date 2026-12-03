import { defineStore } from 'pinia'
import type { UserInfo } from '@/stores/interface/store'
import piniaPersistConfig from '@/stores/helper/persist'
import { useStorage } from '@vueuse/core'

const STORE_NAME = 'geeker-user'
export const useUserStore = defineStore(
  STORE_NAME,
  () => {
    const accessToken = useStorage('accessToken', '')
    const userInfo = useStorage<UserInfo>('userInfo', { name: 'Geeker' } as UserInfo)

    const setToken = (token: string) => {
      accessToken.value = token
      userInfo.value.isLoggedIn = true
    }

    const setRefreshToken = (_token: string) => {
      // refreshToken not used by backend, state not stored
    }

    const clearUserInfo = () => {
      userInfo.value = {} as UserInfo
      accessToken.value = ''
    }

    const setUserInfo = (info: UserInfo) => {
      userInfo.value = info
    }

    const getUserToken = () => {
      return accessToken.value
    }

    return {
      userInfo,
      setToken,
      setUserInfo,
      clearUserInfo,
      setRefreshToken,
      getUserToken,
    }
  },
  {
    persist: piniaPersistConfig(STORE_NAME),
  }
)
