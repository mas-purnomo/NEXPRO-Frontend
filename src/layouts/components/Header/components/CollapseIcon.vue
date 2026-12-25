<template>
  <button
    class="collapse-button"
    type="button"
    aria-controls="nexpro-mobile-navigation"
    :aria-label="
      isMobile ? 'Buka atau tutup navigasi utama' : globalStore.isCollapse ? 'Perluas navigasi' : 'Ciutkan navigasi'
    "
    @click="changeCollapse"
  >
    <el-icon v-if="isMobile">
      <Menu />
    </el-icon>
    <el-icon v-else>
      <component :is="globalStore.isCollapse ? Expand : Fold" />
    </el-icon>
  </button>
</template>

<script setup lang="ts">
import { ElIcon } from 'element-plus'
import { Expand, Fold, Menu } from '@element-plus/icons-vue'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useGlobalStore } from '@/stores/modules/global'

const globalStore = useGlobalStore()
const isMobile = ref(false)

const syncViewport = () => {
  isMobile.value = window.matchMedia('(max-width: 768px)').matches
}

const changeCollapse = () => {
  if (isMobile.value) {
    window.dispatchEvent(new CustomEvent('nexpro:toggle-mobile-menu'))
    return
  }

  globalStore.isCollapse = !globalStore.isCollapse
}

onMounted(() => {
  syncViewport()
  window.addEventListener('resize', syncViewport)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', syncViewport)
})
</script>

<style scoped lang="scss">
.collapse-button {
  display: inline-flex;
  flex: 0 0 44px;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  margin-right: 8px;
  color: var(--el-header-text-color);
  cursor: pointer;
  outline-offset: 2px;
  background: transparent;
  border: 0;
  border-radius: 8px;
  .el-icon {
    font-size: 22px;
  }
  &:hover {
    background: rgb(255 255 255 / 8%);
  }
}
</style>
