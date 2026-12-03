<template>
  <div class="public-layout">
    <header class="public-header">
      <div class="layout-container">
        <div class="layout-logo">
          <img src="@/assets/branding/Logo Nexpro.png" alt="NEXPRO" />
          <span>NEXPRO</span>
        </div>
        <nav class="layout-nav">
          <el-menu mode="horizontal" :default-active="navMenu" class="nav-menu" @select="handleMenuSelect">
            <el-menu-item index="1">
              <template #title> <i class="el-icon-s-home"></i> Beranda </template>
            </el-menu-item>
            <el-menu-item index="2">
              <template #title> <i class="el-icon-s-shopping-basket"></i> Pricing </template>
            </el-menu-item>
            <el-menu-item index="3">
              <template #title> <i class="el-icon-s-marketing"></i> Demo Aplikasi </template>
            </el-menu-item>
            <el-menu-item index="4">
              <template #title> <i class="el-icon-user"></i> Daftar Bos </template>
            </el-menu-item>
            <el-menu-item index="5">
              <template #title> <i class="el-icon-user"></i> Login </template>
            </el-menu-item>
          </el-menu>
        </nav>
      </div>
    </header>
    <main class="public-main">
      <div class="layout-content">
        <router-view />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMenu, ElMenuItem, ElHeader, ElMain, ElIcon } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'

const router = useRouter()
const route = useRoute()

const navMenu = ref('1')

// Set active menu based on current route
watch(
  () => route.path,
  path => {
    switch (path) {
      case '/home':
        navMenu.value = '1'
        break
      case '/pricing':
        navMenu.value = '2'
        break
      case '/demo-aplikasi':
        navMenu.value = '3'
        break
      case '/masuk-bos':
        navMenu.value = '4'
        break
      case '/login':
        navMenu.value = '5'
        break
      default:
        navMenu.value = '1'
    }
  }
)

const handleMenuSelect = (key: string) => {
  switch (key) {
    case '1':
      router.push('/home')
      break
    case '2':
      router.push('/pricing')
      break
    case '3':
      router.push('/demo-aplikasi')
      break
    case '4':
      router.push('/masuk-bos')
      break
    case '5':
      router.push('/login')
      break
  }
}
</script>

<style scoped>
.public-layout {
  .public-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 20px;
    background-color: #ffffff;
    border-bottom: 1px solid #dcdfe0;
    .layout-container {
      display: flex;
      gap: 20px;
      align-items: center;
      .layout-logo {
        display: flex;
        gap: 8px;
        align-items: center;
        img {
          width: 32px;
          height: 32px;
        }
        span {
          font-size: 18px;
          font-weight: bold;
          color: #1f2d3d;
        }
      }
      .layout-nav {
        display: flex;
        gap: 20px;
        .nav-menu {
          .el-menu-item,
          .el-menu-item__title {
            height: 40px;
            padding: 0 15px;
            line-height: 40px;
          }
        }
      }
    }
    .public-main {
      padding: 20px;
      .layout-content {
        min-height: 300px;
      }
    }
  }
}
</style>
