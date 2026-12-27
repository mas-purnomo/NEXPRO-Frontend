import { createRouter, createWebHashHistory, createWebHistory, RouteRecordRaw } from 'vue-router'
import { useUserStore } from '@/stores/modules/user'
import { AuthApi } from '@/api/auth'
import { useAuthStore } from '@/stores/modules/auth'
import { HOME_URL, LOGIN_URL, ROUTER_WHITE_LIST } from '@/config'
import { initDynamicRouter } from '@/routers/modules/dynamicRouter'
import { staticRouter, errorRouter } from '@/routers/modules/staticRouter'
import NProgress from '@/config/nprogress'
import { logoutWithRedirect } from '@/utils'
import PublicLayout from '@/layouts/PublicLayout.vue'

const mode = import.meta.env.VITE_ROUTER_MODE

const routerMode = {
  hash: () => createWebHashHistory(),
  history: () => createWebHistory(),
}

/** description: Parent layout publicly accessible without login */
const parentLayoutRoutes: RouteRecordRaw[] = [
  {
    path: '/',
    component: PublicLayout,
    redirect: HOME_URL,
    children: [
      {
        path: '/home',
        name: 'home',
        component: () => import('@/views/home/index.vue'),
        meta: {
          title: 'Beranda',
          isPublic: true,
        },
      },
      {
        path: '/pricing',
        name: 'pricing',
        component: () => import('@/views/pricing/index.vue'),
        meta: {
          title: 'Pricing Paket',
          isPublic: true,
        },
      },
      {
        path: '/demo-aplikasi',
        name: 'demoAplikasi',
        component: () => import('@/views/assembly/guide/index.vue'),
        meta: {
          title: 'Demo Aplikasi',
          isPublic: true,
        },
      },
      {
        path: '/daftar',
        name: 'signupChoice',
        component: () => import('@/views/account/signup-choice/index.vue'),
        meta: {
          title: 'Pilih Jenis Pendaftaran',
          isPublic: true,
        },
      },
      {
        path: '/masuk-bos',
        name: 'masukBos',
        component: () => import('@/views/account/signup-bos/index.vue'),
        meta: {
          title: 'Daftar Bos',
          isPublic: true,
        },
      },
      {
        path: '/daftar-pelaksana',
        name: 'activatePelaksana',
        component: () => import('@/views/account/activate-pelaksana/index.vue'),
        meta: {
          title: 'Daftar Sebagai Pelaksana',
          isPublic: true,
        },
      },
      {
        path: '/login',
        name: 'login',
        component: () => import('@/views/login/index.vue'),
        meta: {
          title: 'Login',
          isPublic: true,
        },
      },
    ],
  },
]

/** description: operational layout - requires login and authorization */
const operationalLayoutRoutes = []

const router = createRouter({
  history: routerMode[mode](),
  routes: [
    ...parentLayoutRoutes,
    ...staticRouter.filter(route => route.path !== '/' && route.name !== 'login'),
    ...operationalLayoutRoutes,
    ...errorRouter,
  ],
  strict: false,
  scrollBehavior: () => ({ left: 0, top: 0 }),
})

/** description: è·¯ç”±æ‹¦æˆª beforeEach */
/** description: Reset router to initial state */
function resetRouter() {
  try {
    router.getRoutes().forEach(route => {
      if (route.name && route.name !== 'home' && route.name !== 'login') {
        router.removeRoute(route.name)
      }
    })
  } catch (error) {
    console.error('Error resetting router:', error)
  }
}

/* description: beforeEach */
let sessionValidated = false

router.beforeEach(async (to, from) => {
  NProgress.start()

  const title = import.meta.env.VITE_GLOB_APP_TITLE || 'NEXPRO'
  document.title = to.meta.title ? `${to.meta.title} - ${title}` : title

  // Jika route adalah route publik, izinkan tanpa login
  if (to.meta.isPublic) {
    sessionValidated = false
    NProgress.done()
    return
  }

  const userStore = useUserStore()
  const authStore = useAuthStore()

  const clearSession = async () => {
    authStore.flatMenuListGet.forEach(route => {
      const { name } = route
      if (name && router.hasRoute(name)) {
        router.removeRoute(name)
      }
    })
    await authStore.clearAuth()
    userStore.clearUserInfo()
    sessionValidated = false
  }

  if (ROUTER_WHITE_LIST.includes(to.path) && to.path.toLowerCase() !== LOGIN_URL.toLowerCase()) {
    return
  }

  const token = userStore.getUserToken()

  if (token && !sessionValidated) {
    try {
      const user = await AuthApi.me()

      userStore.setUserInfo({
        ...userStore.userInfo,
        ...user,
        isDemo: user.is_demo === true ? true : userStore.userInfo.isDemo,
        isLoggedIn: true,
      })

      sessionValidated = true
    } catch (error) {
      const status = (error as { response?: { status?: number } }).response?.status

      if (status === 401 || !userStore.getUserToken()) {
        await clearSession()

        if (to.path.toLowerCase() === LOGIN_URL.toLowerCase()) {
          return
        }

        return logoutWithRedirect(to)
      }

      return false
    }
  }

  if (!token) {
    if (userStore.userInfo.isLoggedIn || authStore.authMenuList.length) {
      await clearSession()
    }
    sessionValidated = false

    if (to.path.toLowerCase() !== LOGIN_URL.toLowerCase()) {
      return logoutWithRedirect(to)
    }
  }

  if (to.path.toLowerCase() === LOGIN_URL.toLowerCase()) {
    if (userStore.getUserToken() && sessionValidated) {
      return from.fullPath
    }

    resetRouter()
    return
  }

  if (!userStore.getUserToken()) {
    return logoutWithRedirect(to)
  }

  if (!authStore.authMenuList.length) {
    await initDynamicRouter()
    return { ...to, replace: true }
  }

  void authStore.setRouteName(to.name as string)
})

export default router
