<!-- ðŸ’¥ è¿™é‡Œæ˜¯ä¸€æ¬¡æ€§åŠ è½½ LayoutComponents -->
<template>
  <ElWatermark id="watermark" :font="font" :content="watermark ? ['NEXPRO', 'Project Control Intelligent'] : ''">
    <component :is="LayoutComponents[layout]" />
    <ThemeDrawer />
    <Assistenku />
  </ElWatermark>
</template>

<script setup lang="ts">
defineOptions({
  name: 'Layout',
})
import { ElWatermark } from 'element-plus'
import '@/layouts/nexpro-unified-navy.scss'
import { computed, reactive, watch, type Component } from 'vue'
import type { LayoutType } from '@/stores/interface/store'
import { useGlobalStore } from '@/stores/modules/global'
import ThemeDrawer from './components/ThemeDrawer/index.vue'
import Assistenku from '@/components/Assistenku/index.vue'
import LayoutVertical from './LayoutVertical/index.vue'
import LayoutClassic from './LayoutClassic/index.vue'
import LayoutTransverse from './LayoutTransverse/index.vue'
import LayoutColumns from './LayoutColumns/index.vue'

const LayoutComponents: Record<LayoutType, Component> = {
  vertical: LayoutVertical,
  classic: LayoutClassic,
  transverse: LayoutTransverse,
  columns: LayoutColumns,
}

const globalStore = useGlobalStore()

const isDark = computed(() => globalStore.isDark)
const layout = computed(() => globalStore.layout)
const watermark = computed(() => globalStore.watermark)

const font = reactive({ color: 'rgba(0, 0, 0, .15)' })
watch(isDark, () => (font.color = isDark.value ? 'rgba(255, 255, 255, .15)' : 'rgba(0, 0, 0, .15)'), {
  immediate: true,
})
</script>

<style scoped lang="scss">
.layout {
  width: 100%;
  min-width: 0;
  max-width: 100%;
}
:deep(.el-container) {
  min-width: 0;
}
:deep(.el-main) {
  min-width: 0;
}

@media (width <= 600px) {
  :deep(.layout .el-header) {
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    max-width: 100%;
    padding-right: 8px;
    padding-left: 8px;
    overflow: hidden;
  }
  :deep(.tool-bar-lf) {
    flex: 0 0 auto;
    min-width: 0;
  }
  :deep(.tool-bar-lf #breadcrumb) {
    display: none;
  }
  :deep(.tool-bar-lf .collapse-button) {
    flex: 0 0 40px;
    width: 40px;
    height: 40px;
    margin-right: 4px;
  }
  :deep(.tool-bar-ri) {
    display: flex;
    flex: 1 1 auto;
    gap: 6px;
    align-items: center;
    justify-content: flex-end;
    min-width: 0;
    max-width: 100%;
    padding-right: 0;
    overflow: hidden;
  }
  :deep(.tool-bar-ri .header-icon) {
    flex: 0 0 auto;
    gap: 0 2px;
  }
  :deep(.tool-bar-ri .header-icon .el-dropdown:has(#assembly-size)),
  :deep(.tool-bar-ri .header-icon .el-dropdown:has(#language)),
  :deep(#assembly-size),
  :deep(#language),
  :deep(#fullscreen) {
    display: none;
  }
  :deep(.tool-bar-ri .header-icon > .search-menu),
  :deep(.tool-bar-ri .header-icon > .theme-setting),
  :deep(.tool-bar-ri .header-icon > .message) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 30px;
    min-height: 30px;
  }
  :deep(.tool-bar-ri > .el-dropdown) {
    flex: 0 1 auto;
    min-width: 0;
    max-width: 100%;
    overflow: hidden;
  }
  :deep(.avatar) {
    display: inline-flex;
    gap: 6px;
    align-items: center;
    min-width: 0;
    max-width: 100%;
    overflow: hidden;
  }
  :deep(.avatar .username) {
    display: inline-block;
    flex: 1 1 auto;
    min-width: 0;
    max-width: 96px;
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: 13px;
    color: var(--el-header-text-color, #ffffff);
    white-space: nowrap;
  }
  :deep(.avatar img) {
    display: block;
    flex: 0 0 30px;
    width: 30px;
    height: 30px;
    object-fit: cover;
    border-radius: 50%;
  }
  :deep(.el-main) {
    padding: 8px;
  }
}
</style>
