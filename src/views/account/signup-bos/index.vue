<template>
  <div class="signup-bos-page">
    <div class="page-header">
      <h2>Daftar sebagai Bos</h2>
      <p>Silakan lengkapi formulir pendaftaran</p>
    </div>

    <el-card shadow="never" class="form-card">
      <el-form :model="form" :rules="rules" label-width="150px" class="form-layout">
        <el-form-item label="Nama Bos">
          <el-input v-model="form.fullName" placeholder="Nama lengkap" />
        </el-form-item>

        <el-form-item label="Email">
          <el-input v-model="form.email" type="email" placeholder="email@contoh.com" />
        </el-form-item>

        <el-form-item label="Password">
          <el-input v-model="form.password" type="password" placeholder="Kata sandi" />
        </el-form-item>

        <el-form-item label="Nama Perusahaan">
          <el-input v-model="form.companyName" placeholder="Nama perusahaan" />
        </el-form-item>

        <template #bottom>
          <el-button type="primary" @click="submitForm" class="submit-btn"> Daftar </el-button>
          <el-button @click="resetForm" style="margin-left: 10px">Batal</el-button>
        </template>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'

const router = useRouter()

// Form state - manually validated
const form = ref({
  fullName: '',
  email: '',
  password: '',
  companyName: '',
})

const rules = {
  fullName: { required: true, message: 'Harap masukkan nama lengkap', trigger: 'blur' },
  email: { required: true, type: 'email', message: 'Harap masukkan email yang valid', trigger: 'blur' },
  password: { required: true, message: 'Harap masukkan kata sandi', trigger: 'blur' },
  companyName: { required: true, message: 'Harap masukkan nama perusahaan', trigger: 'blur' },
}

// Handle form submission
const submitForm = async () => {
  // Manual validation
  let isValid = true

  if (!form.value.fullName) {
    isValid = false
    ElMessage.warning('Harap masukkan nama lengkap')
  }
  if (!form.value.email || !form.value.email.includes('@')) {
    isValid = false
    ElMessage.warning('Harap masukkan email yang valid')
  }
  if (!form.value.password) {
    isValid = false
    ElMessage.warning('Harap masukkan kata sandi')
  }
  if (!form.value.companyName) {
    isValid = false
    ElMessage.warning('Harap masukkan nama perusahaan')
  }

  if (!isValid) {
    return
  }

  try {
    // Kirim ke API registrasi Bos
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        nama: form.value.fullName,
        email: form.value.email,
        password: form.value.password,
        nama_perusahaan: form.value.companyName,
      }),
    })

    if (response.ok) {
      ElMessage.info('Registrasi berhasil! Silakan login.')
      router.push('/login')
    } else {
      const errorData = await response.json()
      ElMessage.error(errorData.message || 'Terjadi kesalahan saat memproses permintaan')
    }
  } catch (error) {
    ElMessage.error('Terjadi kesalahan jaringan. Silakan coba lagi.')
    console.error(error)
  }
}

// Reset form
const resetForm = () => {
  form.value = {
    fullName: '',
    email: '',
    password: '',
    companyName: '',
  }
}
</script>

<style scoped lang="scss">
.form-card {
  width: 100%;
  max-width: 500px;
  margin: 40px auto;
  .form-layout {
    margin-bottom: 20px;
  }
  .submit-btn {
    width: 100%;
  }
}
</style>
