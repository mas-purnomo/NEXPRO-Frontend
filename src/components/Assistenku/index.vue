<template>
  <div class="assistenku-root">
    <button class="assistenku-trigger" type="button" aria-label="Buka Assistenku" @click="visible = true">
      <el-icon :size="21"><ChatDotRound /></el-icon>
      <span>Assistenku</span>
    </button>

    <el-dialog
      v-model="visible"
      class="assistenku-dialog"
      modal-class="assistenku-dialog-overlay"
      width="560px"
      top="7vh"
      append-to-body
      :close-on-click-modal="false"
    >
      <template #header>
        <div class="assistenku-header">
          <div class="assistenku-header__icon">
            <img :src="asistenCantik" alt="Asistenku" class="assistenku-header__avatar" />
          </div>
          <div>
            <div class="assistenku-header__title">{{ t('assistenku.title') }}</div>
            <div class="assistenku-header__subtitle">{{ t('assistenku.subtitle') }}</div>
          </div>
        </div>
      </template>

      <div class="assistenku-content">
        <section class="assistenku-welcome">
          <div class="assistenku-welcome__eyebrow">{{ t('assistenku.eyebrow') }}</div>
          <h2>{{ t('assistenku.welcomeTitle') }}</h2>
          <p>{{ t('assistenku.welcomeDescription') }}</p>
        </section>

        <div class="assistenku-section-label">{{ t('assistenku.suggestionsTitle') }}</div>

        <div class="assistenku-suggestions">
          <button
            v-for="item in suggestions"
            :key="item"
            class="assistenku-suggestion"
            type="button"
            @click="draft = item"
          >
            <span>{{ item }}</span>
            <el-icon><ChatDotRound /></el-icon>
          </button>
        </div>
      </div>

      <template #footer>
        <div class="assistenku-composer">
          <el-input
            v-model="draft"
            type="textarea"
            :rows="2"
            resize="none"
            maxlength="1000"
            :placeholder="t('assistenku.placeholder')"
          />
          <el-button type="danger" :disabled="!draft.trim()" @click="sendMessage">
            <el-icon><Promotion /></el-icon>
            {{ t('assistenku.send') }}
          </el-button>
        </div>
        <div class="assistenku-footer-note">{{ t('assistenku.footer') }}</div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import asistenCantik from '@/assets/branding/asisten_cantik.jpg'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElMessage } from 'element-plus'
import { ChatDotRound, Promotion } from '@element-plus/icons-vue'

defineOptions({ name: 'Assistenku' })

const { t } = useI18n({ useScope: 'global' })

const visible = ref(false)
const draft = ref('')

const suggestions = computed(() => [
  t('assistenku.suggestion1'),
  t('assistenku.suggestion2'),
  t('assistenku.suggestion3'),
  t('assistenku.suggestion4'),
])

const sendMessage = () => {
  if (!draft.value.trim()) {
    return
  }

  ElMessage.info('Form percakapan siap. Koneksi layanan AI akan dihubungkan pada tahap integrasi.')
}
</script>

<style lang="scss">
.assistenku-trigger {
  position: fixed;
  right: 22px;
  bottom: 22px;
  z-index: 2000;
  display: inline-flex;
  gap: 9px;
  align-items: center;
  padding: 11px 18px;
  font-size: 13.5px;
  font-weight: 600;
  color: #ffffff;
  cursor: pointer;
  background: #0f2b5b;
  border: 1px solid rgb(255 255 255 / 18%);
  border-radius: 999px;
  box-shadow: 0 8px 24px rgb(15 43 91 / 28%);
  transition:
    transform 0.2s ease,
    background-color 0.2s ease,
    box-shadow 0.2s ease;
  &:hover {
    background: #e87524;
    box-shadow: 0 10px 26px rgb(232 117 36 / 32%);
    transform: translateY(-2px);
  }
}
html.dark .assistenku-trigger {
  background: #2b2b2b;
  border-color: #505050;
  box-shadow: 0 8px 24px rgb(0 0 0 / 45%);
  &:hover {
    background: #e87524;
    border-color: #e87524;
  }
}
.assistenku-header {
  display: flex;
  gap: 12px;
  align-items: center;
  min-width: 0;
  &__icon {
    flex: 0 0 46px;
    width: 46px;
    height: 46px;
    padding: 0;
    overflow: hidden;
    border: 2px solid #e87524;
    border-radius: 50%;
    box-shadow: 0 2px 8px rgb(0 0 0 / 15%);
  }
  &__avatar {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top center;
  }
  &__title {
    font-size: 16px;
    font-weight: 700;
    line-height: 1.25;
    color: var(--nexpro-text-primary, #111827);
  }
  &__subtitle {
    margin-top: 2px;
    font-size: 11.5px;
    line-height: 1.3;
    color: var(--nexpro-text-muted, #4b5563);
  }
}
html.dark .assistenku-header {
  &__title {
    color: #ffffff !important;
  }
  &__subtitle {
    color: #cbd5e1 !important;
  }
}
.assistenku-dialog-overlay {
  .el-dialog {
    max-width: calc(100vw - 24px);
    overflow: hidden;
    border-radius: 14px;
    box-shadow: 0 18px 48px rgb(0 0 0 / 28%);
  }
  .el-dialog__header {
    padding: 16px 20px 14px;
    margin-right: 0;
    border-bottom: 1px solid var(--el-border-color-light, #e5e7eb);
  }
  .el-dialog__body {
    padding: 18px 20px;
  }
  .el-dialog__footer {
    padding: 14px 20px 16px;
    border-top: 1px solid var(--el-border-color-light, #e5e7eb);
  }
}
html.dark .assistenku-dialog-overlay {
  .el-dialog__header {
    border-bottom-color: #505050 !important;
  }
  .el-dialog__footer {
    border-top-color: #505050 !important;
  }
}
.assistenku-welcome {
  padding: 14px 16px;
  margin-bottom: 16px;
  background: #f4f6f9;
  border: 1px solid #e2e8f0;
  border-left: 3px solid #e87524;
  border-radius: 9px;
  &__eyebrow {
    margin-bottom: 6px;
    font-size: 10.5px;
    font-weight: 700;
    color: #d46519;
    letter-spacing: 1.1px;
  }
  h2 {
    margin: 0 0 6px;
    font-size: 17px;
    font-weight: 700;
    line-height: 1.35;
    color: #111827;
  }
  p {
    margin: 0;
    font-size: 12.5px;
    line-height: 1.55;
    color: #374151;
  }
}
html.dark .assistenku-welcome {
  background: #2b2b2b;
  border-color: #505050;
  border-left-color: #e87524;
  &__eyebrow {
    color: #f5b963;
  }
  h2 {
    color: #ffffff;
  }
  p {
    color: #e5e7eb;
  }
}
.assistenku-section-label {
  margin-bottom: 8px;
  font-size: 10.5px;
  font-weight: 700;
  color: var(--nexpro-text-muted, #4b5563);
  letter-spacing: 0.9px;
}
html.dark .assistenku-section-label {
  color: #cbd5e1;
}
.assistenku-suggestions {
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.assistenku-suggestion {
  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 10px 13px;
  color: #1f2937;
  text-align: left;
  cursor: pointer;
  background: #ffffff;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  transition: all 0.18s ease;
  span {
    font-size: 12.5px;
    line-height: 1.35;
  }
  .el-icon {
    flex-shrink: 0;
    color: #9ca3af;
  }
  &:hover {
    color: #c65b12;
    background: rgb(232 117 36 / 6%);
    border-color: #e87524;
    .el-icon {
      color: #e87524;
    }
  }
}
html.dark .assistenku-suggestion {
  color: #f1f5f9;
  background: #2b2b2b;
  border-color: #505050;
  &:hover {
    color: #f5b963;
    background: rgb(232 117 36 / 10%);
    border-color: #e87524;
    .el-icon {
      color: #f5b963;
    }
  }
}
.assistenku-composer {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 10px;
  align-items: end;
  .el-button {
    height: 42px;
    padding: 0 16px;
    font-weight: 600;
    color: #ffffff !important;
    background-color: #e87524 !important;
    border-color: #e87524 !important;
    border-radius: 8px;
    &:hover:not(:disabled) {
      background-color: #d46519 !important;
      border-color: #d46519 !important;
    }
    &:disabled {
      opacity: 0.5;
    }
  }
}
.assistenku-footer-note {
  margin-top: 8px;
  font-size: 10.5px;
  color: var(--nexpro-text-muted, #64748b);
  text-align: left;
}
html.dark .assistenku-footer-note {
  color: #9ca3af;
}

@media (width <= 600px) {
  .assistenku-trigger {
    right: 14px;
    bottom: 14px;
    padding: 10px 15px;
    font-size: 13px;
  }
  .assistenku-dialog-overlay {
    .el-dialog {
      width: calc(100vw - 20px) !important;
      margin-top: 4vh;
    }
    .el-dialog__header {
      padding: 14px 15px 12px;
    }
    .el-dialog__body {
      padding: 14px 15px;
    }
    .el-dialog__footer {
      padding: 12px 15px 14px;
    }
  }
  .assistenku-welcome {
    padding: 12px 13px;
    margin-bottom: 12px;
    h2 {
      font-size: 15.5px;
    }
    p {
      font-size: 12px;
    }
  }
  .assistenku-suggestion {
    padding: 9px 11px;
    span {
      font-size: 12px;
    }
  }
}
</style>
