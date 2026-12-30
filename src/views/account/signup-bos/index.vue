<template>
  <div class="signup-bos-page">
    <el-button type="primary" class="signup-trigger" @click="dialogVisible = true"> COBA GRATIS </el-button>

    <el-dialog
      v-model="dialogVisible"
      title="Pendaftaran Akun Bos NEXPRO"
      width="min(480px, calc(100vw - 24px))"
      center
      :teleported="false"
      :close-on-click-modal="!isSubmitting"
      :close-on-press-escape="!isSubmitting"
      :show-close="!isSubmitting"
      class="signup-bos-dialog"
    >
      <el-form :model="form" :rules="rules" label-position="top" class="form-layout">
        <el-form-item label="Nama Bos" prop="fullName">
          <el-input v-model="form.fullName" placeholder="Nama lengkap" autocomplete="name" />
        </el-form-item>

        <el-form-item label="Email" prop="email">
          <el-input v-model="form.email" type="email" placeholder="email@contoh.com" autocomplete="email" />
        </el-form-item>

        <el-form-item label="Password" prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="Kata sandi"
            autocomplete="new-password"
            show-password
          />
          <p class="password-hint">Minimal 6 karakter dan tidak boleh mengandung spasi.</p>
        </el-form-item>

        <el-form-item label="Nama Perusahaan" prop="companyName">
          <el-input v-model="form.companyName" placeholder="Nama perusahaan" autocomplete="organization" />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-actions">
          <el-button type="primary" class="submit-btn" :loading="isSubmitting" @click="submitForm"> Daftar </el-button>

          <el-button :disabled="isSubmitting" @click="dialogVisible = false"> Batal </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { AuthApi } from '@/api/auth'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'

const router = useRouter()
const isSubmitting = ref(false)
const dialogVisible = ref(false)

const form = ref({
  fullName: '',
  email: '',
  password: '',
  companyName: '',
})

const rules = {
  fullName: [{ required: true, message: 'Harap masukkan nama lengkap', trigger: 'blur' }],
  email: [
    { required: true, message: 'Harap masukkan email', trigger: 'blur' },
    { type: 'email' as const, message: 'Format email tidak valid', trigger: 'blur' },
  ],
  password: [{ required: true, message: 'Harap masukkan kata sandi', trigger: 'blur' }],
  companyName: [{ required: true, message: 'Harap masukkan nama perusahaan', trigger: 'blur' }],
}

const submitForm = async () => {
  if (isSubmitting.value) {
    return
  }

  if (!form.value.fullName.trim()) {
    ElMessage.warning('Harap masukkan nama lengkap')
    return
  }

  if (!form.value.email.trim() || !form.value.email.includes('@')) {
    ElMessage.warning('Harap masukkan email yang valid')
    return
  }

  if (!form.value.password) {
    ElMessage.warning('Harap masukkan kata sandi')
    return
  }

  if (form.value.password.length < 6) {
    ElMessage.warning('Password minimal harus 6 karakter')
    return
  }

  if (/\s/.test(form.value.password)) {
    ElMessage.warning('Password tidak boleh mengandung spasi')
    return
  }

  if (!form.value.companyName.trim()) {
    ElMessage.warning('Harap masukkan nama perusahaan')
    return
  }

  isSubmitting.value = true

  try {
    await AuthApi.registerBos({
      nama: form.value.fullName.trim(),
      email: form.value.email.trim(),
      password: form.value.password,
      nama_perusahaan: form.value.companyName.trim(),
    })

    dialogVisible.value = false
    ElMessage.success('Registrasi berhasil! Silakan login.')
    await router.push('/login')
  } catch (error: unknown) {
    const apiError = error as {
      response?: {
        data?: {
          detail?: string
          message?: string
        }
      }
      message?: string
    }

    const message =
      apiError.response?.data?.detail ||
      apiError.response?.data?.message ||
      apiError.message ||
      'Terjadi kesalahan jaringan. Silakan coba lagi.'

    ElMessage.error(message)
    console.error(error)
  } finally {
    isSubmitting.value = false
  }
}
</script>

<style scoped lang="scss">
:global(.public-layout.is-signup-bos .public-header) {
  display: none;
}
:global(.public-layout.is-signup-bos .public-main) {
  min-height: 100vh;
  padding: 0;
}
:global(.public-layout.is-signup-bos .layout-content) {
  min-height: 100vh;
}
.signup-bos-page {
  position: relative;
  box-sizing: border-box;
  width: 100%;
  min-height: 100vh;
  min-height: 100dvh;
  overflow: hidden;
  background-color: #0f2b5b;
  background-image: url('@/assets/branding/BG-10.jpg') !important;
  background-repeat: no-repeat;
  background-position: center center;
  background-size: cover;
}
.signup-trigger {
  position: absolute;
  top: 569px;
  left: 221px;
  min-width: 190px;
  min-height: 46px;
  padding: 0 26px;
  font-size: 14px;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: 0.5px;
  background: linear-gradient(100deg, #f28c28, #e64b25);
  border: none;
  border-radius: 7px;
  box-shadow: 0 5px 18px rgb(0 0 0 / 25%);
  transform: translate(-50%, -50%);
  transition:
    transform 0.2s,
    box-shadow 0.2s;
  &:hover {
    box-shadow: 0 8px 22px rgb(0 0 0 / 30%);
    transform: translate(-50%, calc(-50% - 2px));
  }
}
.form-layout {
  width: 100%;
}
.password-hint {
  margin: 5px 0 0;
  font-size: 11.5px;
  line-height: 1.4;
  color: var(--nexpro-text-muted, var(--el-text-color-secondary));
}
.dialog-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}
.submit-btn {
  min-width: 120px;
  font-weight: 700;
}
:deep(.signup-bos-dialog) {
  overflow: hidden;
  border-radius: 12px;
  .el-dialog__header {
    padding: 18px 22px 12px;
    margin-right: 0;
  }
  .el-dialog__title {
    font-size: 18px;
    font-weight: 700;
  }
  .el-dialog__body {
    padding: 16px 22px 8px;
  }
  .el-dialog__footer {
    padding: 10px 22px 18px;
  }
  .el-form-item__label {
    font-weight: 600;
  }
  .el-input__wrapper {
    min-height: 40px;
  }
}

@media (width <= 768px) {
  .signup-bos-page {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    width: 100%;
    max-width: 100vw;
    min-height: 100dvh;
    padding: 16px 16px 28px;
    overflow-x: hidden;
    background-color: #0b1d3a;
    background-position: center center !important;
    background-size: contain !important;
  }
  .signup-trigger {
    position: relative;
    top: auto;
    bottom: auto;
    left: auto;
    width: min(260px, calc(100vw - 40px));
    min-width: 0;
    min-height: 46px;
    transform: none;
    &:hover {
      transform: none;
    }
  }
}

@media (width <= 520px) {
  :deep(.signup-bos-dialog) {
    width: calc(100vw - 24px) !important;
    .el-dialog__header {
      padding: 14px 16px 10px;
    }
    .el-dialog__title {
      font-size: 16.5px;
    }
    .el-dialog__body {
      padding: 14px 16px 6px;
    }
    .el-dialog__footer {
      padding: 10px 16px 14px;
    }
  }
  .dialog-actions {
    flex-direction: row-reverse;
    .el-button {
      flex: 1;
      margin-left: 0;
    }
  }
}
</style>
