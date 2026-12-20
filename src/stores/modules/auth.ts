import { defineStore } from 'pinia'
import type { AuthState } from '@/stores/interface/store'
import { AccountAPI } from '@/api/account'
import { useUserStore } from '@/stores/modules/user'
import { getFlatMenuList, getShowMenuList, getAllBreadcrumbList } from '@/utils'
import { computed, reactive, toRefs } from 'vue'

export const useAuthStore = defineStore('geeker-auth', () => {
  const userStore = useUserStore()
  const state = reactive<AuthState>({
    // å…¨éƒ¨çš„æŒ‰é’®æƒé™åˆ—è¡¨
    allAuthButtonList: {},
    // èœå•æƒé™åˆ—è¡¨
    authMenuList: [],
    // å½“å‰é¡µé¢çš„ router nameï¼Œç”¨æ¥åšæŒ‰é’®æƒé™ç­›é€‰
    routeName: '',
  })

  const authButtonList = computed(() => {
    return state.allAuthButtonList[state.routeName] || []
  })

  const showMenuListGet = computed(() => getShowMenuList(state.authMenuList))
  const flatMenuListGet = computed(() => getFlatMenuList(state.authMenuList))
  const breadcrumbListGet = computed(() => getAllBreadcrumbList(state.authMenuList))
  const authMenuListGet = computed(() => state.authMenuList)

  const actions = {
    async getAuthButtonList() {
      state.allAuthButtonList = await AccountAPI.getUserButtons()
    },
    async getAuthMenuList() {
      state.authMenuList = await AccountAPI.getUserMenu(userStore.userInfo?.role, userStore.userInfo?.isDemo)
    },
    async setRouteName(name: string) {
      state.routeName = name
    },
    // BARU: Membersihkan seluruh auth state
    async clearAuth() {
      state.authMenuList = []
      state.allAuthButtonList = {}
      state.routeName = ''
    },
  }

  return {
    ...toRefs(state),
    authButtonList,
    showMenuListGet,
    flatMenuListGet,
    breadcrumbListGet,
    authMenuListGet,
    ...actions,
  }
})
