<template>
  <el-container class="layout" :class="{ 'mobile-menu-open': isMobile && mobileMenuOpen }">
    <div v-if="isMobile && mobileMenuOpen" class="mobile-aside-backdrop" aria-hidden="true" @click="closeMobileMenu" />

    <el-aside
      id="nexpro-mobile-navigation"
      class="layout-aside"
      :aria-hidden="isMobile && !mobileMenuOpen ? 'true' : 'false'"
    >
      <div
        class="aside-box"
        :style="{
          width: isMobile ? '280px' : isCollapse ? '65px' : '210px',
        }"
      >
        <div class="logo flex justify-center items-center">
          <img class="logo-img" src="@/assets/branding/Logo Nexpro.png" alt="NEXPRO" />
        </div>

        <el-scrollbar always>
          <el-menu
            :router="false"
            :default-active="activeMenu"
            :collapse="isMobile ? false : isCollapse"
            :unique-opened="accordion"
            :collapse-transition="false"
            @select="closeMobileMenu"
          >
            <sub-menu :menu-list="menuList" />
          </el-menu>
        </el-scrollbar>
      </div>
    </el-aside>

    <el-container>
      <el-header>
        <ToolBarLeft />
        <ToolBarRight />
      </el-header>
      <MainContainer />
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
defineOptions({
  name: 'LayoutVertical',
})

import { ElAside, ElContainer, ElHeader, ElMenu, ElScrollbar } from 'element-plus'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useMobileNavigation } from '@/hooks/useMobileNavigation'
import { useAuthStore } from '@/stores/modules/auth'
import { useGlobalStore } from '@/stores/modules/global'
import MainContainer from '@/layouts/components/Main/index.vue'
import ToolBarLeft from '@/layouts/components/Header/ToolBarLeft.vue'
import ToolBarRight from '@/layouts/components/Header/ToolBarRight.vue'
import SubMenu from '@/layouts/components/Menu/SubMenu.vue'

const route = useRoute()
const authStore = useAuthStore()
const globalStore = useGlobalStore()

const accordion = computed(() => globalStore.accordion)
const isCollapse = computed(() => globalStore.isCollapse)
const menuList = computed(() => authStore.showMenuListGet)
const activeMenu = computed(() => (route.meta.activeMenu ? route.meta.activeMenu : route.path) as string)

const { isMobile, mobileMenuOpen, closeMobileMenu } = useMobileNavigation()
</script>

<style scoped lang="scss">
@use './index';
</style>
