<template>
  <div
    class="public-layout"
    :class="{
      'is-signup-bos': route.path === '/masuk-bos',
      'is-signup-choice': route.path === '/daftar',
      'is-activate-pelaksana': route.path === '/daftar-pelaksana',
      'is-home': route.path === '/home',
      'is-pricing': route.path === '/pricing',
      'is-login': route.path === '/login',
      'mobile-nav-open': toggleMenu,
    }"
  >
    <header v-if="route.path !== '/masuk-bos'" class="public-header">
      <div class="layout-container">
        <div class="layout-logo">
          <img src="@/assets/branding/Logo Nexpro.png" alt="NEXPRO" />
        </div>

        <div class="header-right">
          <SwitchDark class="public-theme-switch" />

          <button
            class="hamburger-menu"
            :class="{ 'is-open': toggleMenu }"
            @click="toggleMenu = !toggleMenu"
            :aria-expanded="toggleMenu"
            aria-label="Toggle navigation menu"
          >
            <span class="bar"></span>
            <span class="bar"></span>
            <span class="bar"></span>
          </button>

          <nav class="layout-nav">
            <el-menu
              mode="horizontal"
              :ellipsis="false"
              :default-active="navMenu"
              class="nav-menu"
              @select="handleMenuSelect"
            >
              <el-menu-item index="1">Beranda</el-menu-item>
              <el-menu-item index="2">Harga</el-menu-item>
              <el-menu-item index="3">Demo Aplikasi</el-menu-item>
              <el-menu-item index="4">Daftar</el-menu-item>
              <el-menu-item index="5">Login</el-menu-item>
            </el-menu>
          </nav>
        </div>
      </div>
    </header>

    <main class="public-main">
      <div class="layout-content">
        <router-view />
      </div>
    </main>
    <Assistenku />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMenu, ElMenuItem } from 'element-plus'
import Assistenku from '@/components/Assistenku/index.vue'
import SwitchDark from '@/components/SwitchDark/index.vue'
import { useRoute, useRouter } from 'vue-router'

const router = useRouter()
const route = useRoute()

const navMenu = ref('1')
const toggleMenu = ref(false)

watch(
  () => route.path,
  path => {
    const routes: Record<string, string> = {
      '/home': '1',
      '/pricing': '2',
      '/demo-aplikasi': '3',
      '/daftar': '4',
      '/login': '5',
    }

    navMenu.value = routes[path] || '1'
    toggleMenu.value = false
  },
  { immediate: true }
)

const handleMenuSelect = (key: string) => {
  const routes: Record<string, string> = {
    '1': '/home',
    '2': '/pricing',
    '3': '/demo-aplikasi',
    '4': '/daftar',
    '5': '/login',
  }

  const target = routes[key]

  if (target) {
    toggleMenu.value = false
    router.push(target)
  }
}
</script>

<style scoped lang="scss">
.public-layout {
  position: relative;
  width: 100%;
  min-height: 100vh;
  .public-header {
    position: relative;
    position: sticky;
    top: 0;
    z-index: 20;
    box-sizing: border-box;
    width: 100%;
    padding: 10px 20px;
    background: var(--el-bg-color, #ffffff);
    border-bottom: 1px solid var(--el-border-color-lighter, #e5e7eb);
    .layout-container {
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      max-width: 1400px;
      margin: 0 auto;
    }
    .layout-logo {
      display: flex;
      gap: 8px;
      align-items: center;
      padding: 5px 10px;
      background-color: #343434;
      border-radius: 6px;
      img {
        display: block;
        width: auto;
        max-width: 180px;
        height: 36px;
        object-fit: contain;
      }
      span {
        font-size: 18px;
        font-weight: bold;
        color: #1f2d3d;
      }
    }
    .header-right {
      display: flex;
      gap: 10px;
      align-items: center;
    }
    .public-theme-switch {
      display: inline-flex;
      align-items: center;
    }
    .layout-nav {
      display: flex;
      align-items: center;
    }
    .nav-menu {
      border-bottom: 0;
      :deep(.el-menu-item) {
        height: 44px;
        line-height: 44px;
      }
    }
    .hamburger-menu {
      display: none;
    }
  }
  .public-main {
    box-sizing: border-box;
    width: 100%;
    padding: 20px;
  }
  .layout-content {
    width: 100%;
    min-height: 300px;
  }
  &.is-pricing {
    .public-header {
      position: sticky;
      top: 0;
      z-index: 50;
      background: var(--el-bg-color, #ffffff);
      border-bottom: 1px solid var(--el-border-color-lighter, #e5e7eb);
    }
    .public-main {
      min-height: calc(100vh - 68px);
      padding: 0;
    }
    .layout-content {
      min-height: calc(100vh - 68px);
    }
    .nav-menu {
      background: transparent;
      :deep(.el-menu-item) {
        color: var(--el-text-color-primary, #1f2937);
        background: transparent !important;
        border-bottom: 2px solid transparent;
        &.is-active {
          font-weight: 600;
          color: #e87524;
          border-bottom-color: #e87524;
        }
      }
    }
  }
  &.is-login {
    .public-header {
      position: absolute;
      top: 0;
      left: 0;
      z-index: 20;
      width: 100%;
      padding: 20px 32px;
      background: transparent;
      border: 0;
    }
    .public-main {
      min-height: 100vh;
      padding: 0;
    }
    .layout-content {
      min-height: 100vh;
    }
    .nav-menu {
      background: transparent;
      :deep(.el-menu-item) {
        background: transparent !important;
      }
    }
  }
  &.is-signup-choice {
    .public-header {
      position: sticky;
      top: 0;
      z-index: 50;
      background: var(--el-bg-color, #ffffff);
      border-bottom: 1px solid var(--el-border-color-lighter, #e5e7eb);
    }
    .public-main,
    .layout-content {
      min-height: calc(100vh - 64px);
    }
    .public-main {
      padding: 0;
    }
    .nav-menu {
      background: transparent;
      :deep(.el-menu-item) {
        color: var(--el-text-color-primary, #1f2937);
        background: transparent !important;
        border-bottom: 2px solid transparent;
        &.is-active {
          font-weight: 600;
          color: #e87524;
          border-bottom-color: #e87524;
        }
      }
    }
  }
  &.is-activate-pelaksana {
    .public-header {
      position: absolute;
      top: 0;
      left: 0;
      z-index: 20;
      width: 100%;
      padding: 20px 32px;
      background: transparent;
      border: 0;
    }
    .public-main,
    .layout-content {
      min-height: 100vh;
    }
    .public-main {
      padding: 0;
    }
    .nav-menu {
      background: transparent;
      :deep(.el-menu-item) {
        color: #ffffff !important;
        background: transparent !important;
        border-bottom: 2px solid transparent;
        &:hover,
        &:focus {
          color: #ffffff !important;
          background: rgb(255 255 255 / 12%) !important;
        }
        &.is-active {
          color: #ffffff !important;
          border-bottom-color: #ffffff !important;
        }
      }
    }
  }

  /* Homepage: header bersih Light/Dark dengan logo kiri atas */
  &.is-home {
    .public-main {
      min-height: calc(100vh - 68px);
      padding: 0;
    }
    .layout-content {
      min-height: calc(100vh - 68px);
    }
    .nav-menu {
      background: transparent;
      :deep(.el-menu-item) {
        color: var(--el-text-color-primary, #1f2937);
        background: transparent !important;
        border-bottom: 2px solid transparent;
        &.is-active {
          font-weight: 600;
          color: var(--el-color-primary, #0f2b5b);
          border-bottom-color: var(--el-color-primary, #0f2b5b);
        }
      }
    }
  }
}

/* Responsive navigation */
@media (width <= 900px) {
  .public-layout {
    &.is-activate-pelaksana .public-header .hamburger-menu .bar {
      background: #ffffff;
    }
    .public-header {
      .layout-logo {
        padding: 4px 8px;
      }
      .layout-logo img {
        width: auto;
        max-width: 140px;
        height: 30px;
        object-fit: contain;
      }
      .hamburger-menu {
        z-index: 1002;
        display: flex;
        flex-direction: column;
        gap: 5px;
        justify-content: center;
        padding: 8px;
        cursor: pointer;
        background: transparent;
        border: 0;
        .bar {
          display: block;
          width: 25px;
          height: 3px;
          background: #343541;
          border-radius: 2px;
          transition: 0.25s;
        }
        &.is-open {
          .bar:nth-child(1) {
            transform: translateY(8px) rotate(45deg);
          }
          .bar:nth-child(2) {
            opacity: 0;
          }
          .bar:nth-child(3) {
            transform: translateY(-8px) rotate(-45deg);
          }
        }
      }
      .layout-nav {
        position: fixed;
        top: 72px;
        right: 16px;
        z-index: 1001;
        display: none;
        width: min(280px, calc(100vw - 32px));
        max-height: calc(100vh - 90px);
        overflow-y: auto;
        background: #ffffff;
        border-radius: 8px;
        box-shadow: 0 8px 24px rgb(0 0 0 / 18%);
      }
      .nav-menu {
        display: flex;
        flex-direction: column;
        width: 100%;
        height: auto;
        background: #ffffff;
        border: 0;
        :deep(.el-menu-item) {
          height: 48px;
          line-height: 48px;
          color: #343541 !important;
          background: #ffffff !important;
          border-right: 0;
          border-bottom: 1px solid #e5e7eb;
          &.is-active {
            color: #409eff !important;
            border-bottom-color: #e5e7eb;
          }
        }
      }
    }
    &.mobile-nav-open {
      .public-header {
        .layout-nav {
          display: block;
        }
      }
    }
    &.is-home,
    &.is-pricing,
    &.is-signup-choice {
      .public-header {
        padding: 10px 14px;
        .hamburger-menu .bar {
          background: var(--el-text-color-primary, #1f2937);
        }
        .layout-nav {
          background: var(--el-bg-color, #ffffff);
          border: 1px solid var(--el-border-color-light, #e5e7eb);
        }
        .nav-menu {
          background: var(--el-bg-color, #ffffff);
          :deep(.el-menu-item) {
            color: var(--el-text-color-primary, #1f2937) !important;
            background: var(--el-bg-color, #ffffff) !important;
            border-bottom-color: var(--el-border-color-lighter, #e5e7eb);
            &.is-active {
              color: #e87524 !important;
              border-bottom-color: var(--el-border-color-lighter, #e5e7eb);
            }
          }
        }
      }
    }
  }
}
</style>
