<template>
  <Maximize v-show="maximize" />
  <Tabs v-show="tabs" />
  <el-main>
    <div v-if="userInfo.isDemo" class="demo-session-banner">
      <strong>Sesi Demo</strong>
      <span
        >Contoh 2 proyek aktif. Alur: Proyek → RAB → Material Diterima → Opname → Dashboard. Data sesi ini bisa
        ditambah.</span
      >
    </div>
    <router-view v-slot="{ Component, route }">
      <transition appear name="fade-transform" mode="out-in">
        <keep-alive :include="keepAliveName">
          <component :is="createComponentWrapper(Component, route)" v-if="isRouterShow" :key="route.fullPath" />
        </keep-alive>
      </transition>
    </router-view>
  </el-main>
  <el-footer v-show="footer">
    <Footer />
  </el-footer>
</template>

<script setup lang="ts">
defineOptions({
  name: 'MainContainer',
})
import { ElFooter, ElMain } from 'element-plus'
import { ref, provide, watch, h, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useDebounceFn, useEventListener } from '@vueuse/core'
import { useGlobalStore } from '@/stores/modules/global'
import { useKeepAliveStore } from '@/stores/modules/keepAlive'
import { useUserStore } from '@/stores/modules/user'
import Maximize from './components/Maximize.vue'
import Tabs from '@/layouts/components/Tabs/index.vue'
import Footer from '@/layouts/components/Footer/index.vue'

const globalStore = useGlobalStore()
const { maximize, isCollapse, layout, tabs, footer } = storeToRefs(globalStore)

const keepAliveStore = useKeepAliveStore()
const { keepAliveName } = storeToRefs(keepAliveStore)
const userStore = useUserStore()
const { userInfo } = storeToRefs(userStore)

// 注入刷新页面方法
const isRouterShow = ref(true)
const refreshCurrentPage = (val: boolean) => (isRouterShow.value = val)
provide('refresh', refreshCurrentPage)

// 解决详情页 keep-alive 问题
const wrapperMap = new Map()
function createComponentWrapper(component, route) {
  if (!component) {
    return
  }
  const wrapperName = route.fullPath
  let wrapper = wrapperMap.get(wrapperName)
  if (!wrapper) {
    wrapper = { name: wrapperName, render: () => h(component) }
    wrapperMap.set(wrapperName, wrapper)
  }
  return h(wrapper)
}

// 监听当前页面是否最大化，动态添加 class
watch(
  () => maximize.value,
  () => {
    const app = document.getElementById('app') as HTMLElement
    if (maximize.value) {
      app.classList.add('main-maximize')
    } else {
      app.classList.remove('main-maximize')
    }
  },
  { immediate: true }
)

// 监听布局变化，在 body 上添加相对应的 layout class
watch(
  () => layout.value,
  () => {
    const body = document.body as HTMLElement
    body.setAttribute('class', layout.value)
  },
  { immediate: true }
)

// 监听窗口大小变化，折叠侧边栏
const screenWidth = ref(0)
const listeningWindow = useDebounceFn(() => {
  screenWidth.value = document.body.clientWidth
  if (!isCollapse.value && screenWidth.value < 1200) {
    globalStore.isCollapse = true
  }
  if (isCollapse.value && screenWidth.value > 1200) {
    globalStore.isCollapse = false
  }
}, 100)

onMounted(() => listeningWindow())
useEventListener(window, 'resize', listeningWindow)
</script>

<style scoped lang="scss">
@use './index';
.demo-session-banner {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 14px;
  margin: 0 0 12px;
  font-size: 13px;
  color: #76510b;
  background: #fff8e8;
  border: 1px solid #f2d39b;
  border-radius: 8px;
  strong {
    white-space: nowrap;
  }
}

@media (width <= 600px) {
  .demo-session-banner {
    flex-direction: column;
    gap: 3px;
    align-items: flex-start;
  }
}
</style>
