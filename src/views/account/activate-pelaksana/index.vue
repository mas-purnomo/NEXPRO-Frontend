<template>
  <div class="activate-pelaksana-page" :style="{ '--activation-background': `url(${activationBackground})` }">
    <el-card class="activation-card" shadow="hover">
      <div class="activation-heading">
        <h2>Aktivasi Akun Pelaksana</h2>
        <p>Aktivasi akun NEXPRO melalui undangan perusahaan.</p>
      </div>

      <div v-if="isValidating" class="activation-state">
        <el-icon class="is-loading" :size="30"><Loading /></el-icon>
        <p>Memeriksa undangan...</p>
      </div>

      <template v-else-if="!token">
        <el-alert
          title="Undangan diperlukan"
          type="info"
          :closable="false"
          show-icon
          description="Pendaftaran akun Pelaksana hanya dapat dilakukan melalui tautan undangan dari Bos perusahaan."
        />
        <div class="activation-actions">
          <el-button type="primary" @click="router.push('/login')"> Kembali ke Login </el-button>
        </div>
      </template>

      <template v-else-if="!isValid">
        <el-alert
          title="Undangan tidak dapat digunakan"
          type="error"
          :closable="false"
          show-icon
          :description="validationError"
        />
        <div class="activation-actions">
          <el-button type="primary" @click="router.push('/login')"> Ke Halaman Login </el-button>
        </div>
      </template>

      <template v-else>
        <el-alert
          title="Undangan berhasil diverifikasi"
          type="success"
          :closable="false"
          show-icon
          class="verification-alert"
        />

        <div class="identity-panel">
          <div class="identity-row">
            <span>Nama Pelaksana</span>
            <strong>{{ invitation.nama }}</strong>
          </div>
          <div class="identity-row">
            <span>Kode Pelaksana</span>
            <strong>{{ invitation.kode_pelaksana }}</strong>
          </div>
          <div class="identity-row">
            <span>Email</span>
            <strong>{{ invitation.email }}</strong>
          </div>
          <div class="identity-row">
            <span>Perusahaan</span>
            <strong>{{ invitation.nama_perusahaan }}</strong>
          </div>
        </div>

        <el-divider content-position="left">Buat Password Akun</el-divider>

        <el-form label-position="top" class="activation-form">
          <el-form-item label="Password Baru">
            <el-input
              v-model="form.password"
              type="password"
              placeholder="Minimal 6 karakter"
              autocomplete="new-password"
              show-password
            />
          </el-form-item>

          <el-form-item label="Konfirmasi Password">
            <el-input
              v-model="form.confirmPassword"
              type="password"
              placeholder="Ulangi password"
              autocomplete="new-password"
              show-password
              @keyup.enter="submitActivation"
            />
          </el-form-item>

          <p class="password-hint">Minimal 6 karakter dan tidak boleh mengandung spasi.</p>

          <el-button
            type="primary"
            class="submit-button"
            :loading="isSubmitting"
            :disabled="isSubmitting"
            @click="submitActivation"
          >
            Aktifkan Akun
          </el-button>
        </el-form>
      </template>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { AuthApi, type ResPelaksanaInvitationValidation } from '@/api/auth'
import activationBackground from '@/assets/branding/BG-5.jpg'

const route = useRoute()
const router = useRouter()

const token = typeof route.query.token === 'string' ? route.query.token : ''

const isValidating = ref(true)
const isValid = ref(false)
const isSubmitting = ref(false)
const validationError = ref('Undangan tidak valid atau sudah tidak berlaku.')

const invitation = ref<ResPelaksanaInvitationValidation>({
  valid: false,
  nama: '',
  email: '',
  kode_pelaksana: '',
  nama_perusahaan: '',
  expires_at: '',
})

const form = reactive({
  password: '',
  confirmPassword: '',
})

const validateInvitation = async () => {
  if (!token) {
    isValidating.value = false
    return
  }

  try {
    const result = await AuthApi.validatePelaksanaInvitation({ token })
    invitation.value = result
    isValid.value = result.valid
  } catch (error: unknown) {
    validationError.value = error instanceof Error ? error.message : 'Undangan tidak valid atau sudah kedaluwarsa.'
  } finally {
    isValidating.value = false
  }
}

const submitActivation = async () => {
  if (isSubmitting.value) {
    return
  }

  if (form.password.length < 6) {
    ElMessage.warning('Password minimal 6 karakter.')
    return
  }

  if (/\s/.test(form.password)) {
    ElMessage.warning('Password tidak boleh mengandung spasi.')
    return
  }

  if (form.password !== form.confirmPassword) {
    ElMessage.warning('Konfirmasi password tidak sama.')
    return
  }

  isSubmitting.value = true

  try {
    await AuthApi.activatePelaksanaInvitation({
      token,
      password: form.password,
    })

    ElMessage.success('Aktivasi akun berhasil. Silakan login.')
    await router.push('/login')
  } catch (error: unknown) {
    ElMessage.error(error instanceof Error ? error.message : 'Aktivasi akun gagal.')
  } finally {
    isSubmitting.value = false
  }
}

onMounted(validateInvitation)
</script>

<style scoped lang="scss">
.activate-pelaksana-page {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 120px 16px 32px;
  background-image: linear-gradient(rgb(5 14 30 / 48%), rgb(5 14 30 / 48%)), var(--activation-background);
  background-repeat: no-repeat;
  background-position: center;
  background-size: cover;
}
.activation-card {
  width: 100%;
  max-width: 520px;
  color: #ffffff;
  background: rgb(255 255 255 / 8%);
  border-color: rgb(255 255 255 / 42%);
  border-radius: 12px;
  :deep(.el-card__body) {
    background: transparent;
  }
  :deep(.el-form-item__label),
  :deep(.el-divider__text),
  :deep(.el-divider__before),
  :deep(.el-divider__after),
  :deep(.el-alert__title),
  :deep(.el-alert__description) {
    color: #ffffff;
  }
  :deep(.el-divider__before),
  :deep(.el-divider__after) {
    border-color: rgb(255 255 255 / 45%);
  }
  :deep(.el-alert) {
    background: rgb(255 255 255 / 10%);
  }
}
.activation-heading {
  margin-bottom: 24px;
  text-align: center;
  h2 {
    margin: 0 0 8px;
    font-size: 22px;
    color: #ffffff;
  }
  p {
    margin: 0;
    font-size: 13px;
    color: #e2e8f0;
  }
}
.activation-state {
  padding: 30px 0;
  color: #e2e8f0;
  text-align: center;
}
.verification-alert {
  margin-bottom: 18px;
}
.identity-panel {
  padding: 15px;
  background: rgb(255 255 255 / 8%);
  border: 1px solid rgb(255 255 255 / 30%);
  border-radius: 8px;
}
.identity-row {
  display: flex;
  gap: 16px;
  justify-content: space-between;
  padding: 9px 0;
  font-size: 13px;
  border-bottom: 1px solid rgb(255 255 255 / 22%);
  &:last-child {
    border-bottom: 0;
  }
  span {
    flex-shrink: 0;
    color: #e2e8f0;
  }
  strong {
    color: #ffffff;
    text-align: right;
    overflow-wrap: anywhere;
  }
}
.password-hint {
  margin: -5px 0 16px;
  font-size: 12px;
  color: #e2e8f0;
}
.submit-button {
  width: 100%;
}
.activation-actions {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

@media (width <= 480px) {
  .activation-heading h2 {
    font-size: 19px;
  }
  .identity-row {
    flex-direction: column;
    gap: 4px;
    strong {
      text-align: left;
    }
  }
}
</style>
