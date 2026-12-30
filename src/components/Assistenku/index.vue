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
  right: 24px;
  bottom: 24px;
  z-index: 2000;
  display: inline-flex;
  gap: 10px;
  align-items: center;
  padding: 12px 19px;
  font-size: 14px;
  font-weight: 600;
  color: #ffffff;
  cursor: pointer;
  background: #142b45;
  border: 1px solid rgb(255 255 255 / 16%);
  border-radius: 30px;
  box-shadow: 0 6px 22px rgb(20 43 69 / 28%);
  transition: all 0.2s ease;
  &:hover {
    background: #d02b27;
    transform: translateY(-2px);
  }
}
.assistenku-header {
  display: flex;
  gap: 12px;
  align-items: center;
  &__icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 42px;
    height: 42px;
    color: white;
    background: #142b45;
    border-radius: 11px;
  }
  &__title {
    font-size: 17px;
    font-weight: 700;
    color: #142b45;
  }
  &__subtitle {
    margin-top: 3px;
    font-size: 11px;
    color: #7a8694;
  }
}
.assistenku-dialog-overlay {
  .el-dialog {
    max-width: calc(100vw - 24px);
    overflow: hidden;
    border-radius: 16px;
  }
  .el-dialog__header {
    padding: 20px 22px 15px;
    margin-right: 0;
    border-bottom: 1px solid #e9edf2;
  }
  .el-dialog__body {
    padding: 22px;
  }
  .el-dialog__footer {
    padding: 16px 22px 19px;
    border-top: 1px solid #e9edf2;
  }
}
.assistenku-welcome {
  padding: 20px;
  margin-bottom: 25px;
  background: #f3f6fa;
  border-left: 4px solid #d02b27;
  border-radius: 10px;
  &__eyebrow {
    margin-bottom: 9px;
    font-size: 11px;
    font-weight: 700;
    color: #d02b27;
    letter-spacing: 1.4px;
  }
  h2 {
    margin: 0 0 10px;
    font-size: 19px;
    line-height: 1.4;
    color: #142b45;
  }
  p {
    margin: 0;
    font-size: 13px;
    line-height: 1.7;
    color: #647184;
  }
}
.assistenku-section-label {
  margin-bottom: 11px;
  font-size: 10px;
  font-weight: 700;
  color: #8993a1;
  letter-spacing: 1px;
}
.assistenku-suggestions {
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.assistenku-suggestion {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 12px 14px;
  color: #34465c;
  text-align: left;
  cursor: pointer;
  background: #ffffff;
  border: 1px solid #e5eaf0;
  border-radius: 9px;
  transition: all 0.2s ease;
  &:hover {
    color: #d02b27;
    background: #fffafa;
    border-color: #d02b27;
  }
  span {
    font-size: 12px;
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
  }
}
.assistenku-footer-note {
  margin-top: 10px;
  font-size: 10px;
  color: #9aa3ad;
  text-align: left;
}

@media (width <= 600px) {
  .assistenku-trigger {
    right: 16px;
    bottom: 16px;
    padding: 11px 16px;
  }
  .assistenku-dialog-overlay {
    .el-dialog {
      width: calc(100vw - 24px) !important;
      margin-top: 4vh;
    }
    .el-dialog__body {
      padding: 16px;
    }
    .el-dialog__footer {
      padding: 14px 16px;
    }
  }
  .assistenku-welcome {
    padding: 16px;
    h2 {
      font-size: 17px;
    }
  }
}
.assistenku-header__icon {
  flex: 0 0 46px;
  width: 46px !important;
  height: 46px !important;
  padding: 0 !important;
  overflow: hidden;
  border: 2px solid #e87524;
  border-radius: 50% !important;
}
.assistenku-header__avatar {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
}
</style>
