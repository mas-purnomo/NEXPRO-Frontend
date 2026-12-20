<template>
  <ElConfigProvider :locale="locale" :size="assemblySize" :button="buttonConfig">
    <RouterView />
  </ElConfigProvider>
</template>

<script setup lang="ts">
import { onMounted, reactive, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { getBrowserLang } from '@/utils'
import { useTheme } from '@/hooks/useTheme'
import { ElConfigProvider } from 'element-plus'
import type { LanguageType } from './stores/interface/store'
import { useGlobalStore } from '@/stores/modules/global'
import en from 'element-plus/es/locale/lang/en'
import idLocale from 'element-plus/es/locale/lang/id'

const globalStore = useGlobalStore()

// init theme
const { initTheme } = useTheme()
initTheme()

// init language
const i18n = useI18n()
onMounted(() => {
  const savedLanguage = globalStore.language as string | null
  const language = savedLanguage === 'en' ? 'en' : (getBrowserLang() as LanguageType)
  i18n.locale.value = language || ''
  globalStore.language = language
})

// element language
const locale = computed(() => {
  if (globalStore.language === 'en') {
    return en
  }
  return idLocale
})

// element assemblySize
const assemblySize = computed(() => globalStore.assemblySize)

// element button config
const buttonConfig = reactive({ autoInsertSpace: false })
</script>
