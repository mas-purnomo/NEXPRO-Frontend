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
    min-width: 0;
    padding-right: 8px;
    padding-left: 8px;
  }
  :deep(.tool-bar-lf) {
    min-width: 0;
  }
  :deep(.tool-bar-lf #breadcrumb) {
    display: none;
  }
  :deep(.tool-bar-lf .collapse-button) {
    margin-right: 8px;
  }
  :deep(.tool-bar-ri) {
    flex-shrink: 0;
    gap: 8px;
    min-width: 0;
    padding-right: 0;
  }
  :deep(.tool-bar-ri .header-icon) {
    flex-shrink: 0;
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
    min-width: 32px;
    min-height: 32px;
  }
  :deep(.avatar) {
    display: inline-flex;
    flex-shrink: 0;
    gap: 6px;
    align-items: center;
    overflow: visible;
  }
  :deep(.avatar .username) {
    display: inline-block;
    max-width: 120px;
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: 13px;
    color: var(--el-header-text-color, #ffffff);
    white-space: nowrap;
  }
  :deep(.avatar img) {
    display: block;
    flex: 0 0 32px;
    width: 32px;
    height: 32px;
    object-fit: cover;
    border-radius: 50%;
  }
  :deep(.el-main) {
    padding: 8px;
  }
}
</style>
