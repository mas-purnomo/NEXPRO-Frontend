<template>
  <div class="signup-bos-page">
    <section class="signup-bos-card">
      <span class="signup-eyebrow">AKUN UTAMA NEXPRO</span>
      <h1 class="signup-title">Daftar Akun Bos</h1>
      <p class="signup-subtitle">
        Kelola proyek konstruksi, pantau material diterima, opname lapangan, dan evaluasi kinerja dalam satu dashboard.
      </p>

      <ul class="signup-highlights">
        <li>
          <span class="check-dot">&#10003;</span>
          <span>Pantau ringkasan kinerja &amp; grafik evaluasi langsung</span>
        </li>
        <li>
          <span class="check-dot">&#10003;</span>
          <span>Kelola akun Pelaksana lapangan dalam satu perusahaan</span>
        </li>
        <li>
          <span class="check-dot">&#10003;</span>
          <span>Dokumentasi foto, titik GPS, dan ekspor laporan PDF</span>
        </li>
      </ul>

      <el-button type="primary" class="signup-trigger" @click="dialogVisible = true"> COBA GRATIS </el-button>

      <a class="signup-back-link" href="#/daftar">&larr; Kembali ke Pilih Jenis Pendaftaran</a>
    </section>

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
:global(.public-layout.is-signup-bos .public-main),
:global(.public-layout.is-signup-bos .layout-content) {
  min-height: 100vh;
  padding: 0;
}
.signup-bos-page {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 100vh;
  min-height: 100dvh;
  padding: 24px 16px;
  color: var(--nexpro-text-primary, var(--el-text-color-primary));
  background-color: var(--el-bg-color-page);
  background-image: none;
}
.signup-bos-card {
  box-sizing: border-box;
  width: 100%;
  max-width: 480px;
  padding: 28px 26px 24px;
  background-color: var(--el-bg-color);
  border: 1px solid #cbd5e1;
  border-top: 3px solid #e87524;
  border-radius: 12px;
  box-shadow: 0 10px 28px rgb(0 0 0 / 6%);
}
:global(html.dark) .signup-bos-card {
  background-color: #343434;
  border-color: #505050;
  box-shadow: 0 12px 32px rgb(0 0 0 / 32%);
}
.signup-eyebrow {
  display: block;
  margin-bottom: 6px;
  font-size: 11px;
  font-weight: 700;
  color: #d46519;
  letter-spacing: 1.2px;
}
:global(html.dark) .signup-eyebrow {
  color: #f5b963;
}
.signup-title {
  margin: 0 0 8px;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.25;
  color: var(--nexpro-text-primary, var(--el-text-color-primary));
}
.signup-subtitle {
  margin: 0 0 18px;
  font-size: 13.5px;
  line-height: 1.55;
  color: var(--nexpro-text-secondary, var(--el-text-color-regular));
}
.signup-highlights {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px;
  margin: 0 0 22px;
  list-style: none;
  background-color: var(--el-fill-color-light);
  border: 1px solid var(--el-border-color-light);
  border-radius: 8px;
  li {
    display: flex;
    gap: 9px;
    align-items: flex-start;
    font-size: 12.5px;
    line-height: 1.4;
    color: var(--nexpro-text-secondary, var(--el-text-color-regular));
  }
}
:global(html.dark) .signup-highlights {
  background-color: #2b2b2b;
  border-color: #505050;
}
.check-dot {
  flex: 0 0 18px;
  width: 18px;
  height: 18px;
  font-size: 11px;
  font-weight: 700;
  line-height: 18px;
  color: #ffffff;
  text-align: center;
  background-color: #16a34a;
  border-radius: 50%;
}
.signup-trigger {
  width: 100%;
  min-height: 44px;
  font-size: 14px;
  font-weight: 700;
  color: #ffffff !important;
  letter-spacing: 0.5px;
  background-color: #e87524 !important;
  border-color: #e87524 !important;
  border-radius: 8px;
  &:hover,
  &:focus {
    background-color: #d46519 !important;
    border-color: #d46519 !important;
  }
}
.signup-back-link {
  display: block;
  margin-top: 14px;
  font-size: 12.5px;
  color: var(--nexpro-text-muted, var(--el-text-color-secondary));
  text-align: center;
  text-decoration: none;
  &:hover {
    color: #e87524;
    text-decoration: underline;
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

@media (width <= 520px) {
  .signup-bos-page {
    padding: 16px 12px;
  }
  .signup-bos-card {
    padding: 20px 16px 18px;
  }
  .signup-title {
    font-size: 21px;
  }
  .signup-subtitle {
    margin-bottom: 14px;
    font-size: 12.5px;
  }
  .signup-highlights {
    gap: 8px;
    padding: 12px;
    margin-bottom: 18px;
    li {
      font-size: 12px;
    }
  }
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
