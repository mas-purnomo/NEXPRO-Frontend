import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const MOBILE_BREAKPOINT = '(max-width: 768px)'
const TOGGLE_EVENT = 'nexpro:toggle-mobile-menu'

export const useMobileNavigation = () => {
  const route = useRoute()
  const isMobile = ref(false)
  const mobileMenuOpen = ref(false)

  const syncViewport = () => {
    isMobile.value = window.matchMedia(MOBILE_BREAKPOINT).matches

    if (!isMobile.value) {
      mobileMenuOpen.value = false
    }
  }

  const toggleMobileMenu = () => {
    if (isMobile.value) {
      mobileMenuOpen.value = !mobileMenuOpen.value
    }
  }

  const closeMobileMenu = () => {
    mobileMenuOpen.value = false
  }

  watch(() => route.fullPath, closeMobileMenu)

  const handleKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      closeMobileMenu()
    }
  }

  onMounted(() => {
    syncViewport()
    window.addEventListener('resize', syncViewport)
    window.addEventListener(TOGGLE_EVENT, toggleMobileMenu)
    window.addEventListener('keydown', handleKeydown)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', syncViewport)
    window.removeEventListener(TOGGLE_EVENT, toggleMobileMenu)
    window.removeEventListener('keydown', handleKeydown)
  })

  return {
    isMobile,
    mobileMenuOpen,
    toggleMobileMenu,
    closeMobileMenu,
  }
}
