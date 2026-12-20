<template>
  <div class="nexpro-personalisasi-user">
    <div class="page-header">
      <h1>Personalisasi User</h1>
      <p>Kelola identitas dan informasi perusahaan.</p>
    </div>

    <div v-if="loading" class="loading-state">Memuat profil perusahaan...</div>

    <div v-else-if="error" class="error-state">
      <el-alert :title="error" type="error" :closable="false" show-icon />
      <el-button type="primary" @click="loadProfile">Coba Lagi</el-button>
    </div>

    <el-card v-else shadow="never" class="profile-card">
      <template #header>
        <div class="card-header">
          <div>
            <h2>Profil Perusahaan</h2>
            <p>Informasi ini digunakan sebagai identitas perusahaan NEXPRO.</p>
          </div>
          <el-tag :type="isBos ? 'success' : 'info'">
            {{ isBos ? 'Akses Pengelolaan' : 'Akses Baca' }}
          </el-tag>
        </div>
      </template>

      <el-alert
        v-if="!isBos"
        title="Anda dapat melihat profil perusahaan, tetapi perubahan hanya dapat dilakukan oleh Bos."
        type="info"
        :closable="false"
        show-icon
        class="access-info"
      />

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        :disabled="!isBos || saving"
        class="profile-form"
      >
        <el-form-item label="Nama Perusahaan" prop="nama">
          <el-input
            v-model="form.nama"
            placeholder="Masukkan nama perusahaan"
            maxlength="200"
            show-word-limit
            clearable
          />
        </el-form-item>

        <el-form-item label="Nama Pimpinan" prop="nama_pimpinan">
          <el-input
            v-model="form.nama_pimpinan"
            placeholder="Masukkan nama pimpinan perusahaan"
            maxlength="200"
            show-word-limit
            clearable
          />
        </el-form-item>

        <el-form-item label="Kontak" prop="kontak">
          <el-input
            v-model="form.kontak"
            placeholder="Nomor telepon, WhatsApp, atau email perusahaan"
            maxlength="150"
            show-word-limit
            clearable
          />
          <div class="field-hint">Gunakan kontak aktif yang dapat dihubungi untuk keperluan komunikasi.</div>
        </el-form-item>
      </el-form>

      <div v-if="isBos" class="form-actions">
        <el-button :disabled="!hasChanges || saving" @click="resetForm"> Batalkan Perubahan </el-button>
        <el-button type="primary" :loading="saving" :disabled="!hasChanges" @click="saveProfile">
          Simpan Perubahan
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { NexproAPI, type CompanyProfile } from '@/api/nexpro'
import { useUserStore } from '@/stores/modules/user'

type EditableProfile = Pick<CompanyProfile, 'nama' | 'nama_pimpinan' | 'kontak'>

const userStore = useUserStore()

const isBos = computed(() => userStore.userInfo?.role === 'Bos')

const loading = ref(false)
const saving = ref(false)
const error = ref<string | null>(null)
const formRef = ref<FormInstance>()

const emptyProfile = (): EditableProfile => ({
  nama: '',
  nama_pimpinan: '',
  kontak: '',
})

const form = reactive<EditableProfile>(emptyProfile())
const originalProfile = ref<EditableProfile>(emptyProfile())

const hasChanges = computed(() => {
  return (
    form.nama !== originalProfile.value.nama ||
    form.nama_pimpinan !== originalProfile.value.nama_pimpinan ||
    form.kontak !== originalProfile.value.kontak
  )
})

const rules: FormRules = {
  nama: [
    { required: true, message: 'Nama perusahaan wajib diisi', trigger: 'blur' },
    { whitespace: true, message: 'Nama perusahaan tidak boleh kosong', trigger: 'blur' },
  ],
}

const applyProfile = (profile: CompanyProfile) => {
  form.nama = profile.nama || ''
  form.nama_pimpinan = profile.nama_pimpinan || ''
  form.kontak = profile.kontak || ''

  originalProfile.value = {
    nama: form.nama,
    nama_pimpinan: form.nama_pimpinan,
    kontak: form.kontak,
  }

  formRef.value?.clearValidate()
}

const loadProfile = async () => {
  loading.value = true
  error.value = null

  try {
    const profile = await NexproAPI.getCompanyProfile()
    applyProfile(profile)
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : 'Gagal memuat profil perusahaan.'
  } finally {
    loading.value = false
  }
}

const resetForm = () => {
  form.nama = originalProfile.value.nama
  form.nama_pimpinan = originalProfile.value.nama_pimpinan
  form.kontak = originalProfile.value.kontak
  formRef.value?.clearValidate()
}

const saveProfile = async () => {
  if (!isBos.value) {
    ElMessage.error('Hanya Bos yang dapat mengubah profil perusahaan.')
    return
  }

  if (!formRef.value) {
    return
  }

  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) {
    return
  }

  saving.value = true

  try {
    const saved = await NexproAPI.updateCompanyProfile({
      nama: form.nama.trim(),
      nama_pimpinan: form.nama_pimpinan.trim(),
      kontak: form.kontak.trim(),
    })

    applyProfile(saved)

    userStore.setUserInfo({
      ...userStore.userInfo,
      nama_perusahaan: saved.nama,
    })

    ElMessage.success('Personalisasi User berhasil disimpan.')
  } catch (e: unknown) {
    ElMessage.error(e instanceof Error ? e.message : 'Gagal menyimpan profil perusahaan.')
  } finally {
    saving.value = false
  }
}

onMounted(loadProfile)
</script>

<style scoped>
.nexpro-personalisasi-user {
  width: 100%;
}
.page-header {
  margin-bottom: 20px;
}
.page-header h1 {
  margin: 0 0 6px;
  font-size: 22px;
  font-weight: 600;
}
.page-header p {
  margin: 0;
  line-height: 1.6;
  color: var(--el-text-color-secondary);
}
.profile-card {
  max-width: 820px;
}
.card-header {
  display: flex;
  gap: 16px;
  align-items: center;
  justify-content: space-between;
}
.card-header h2 {
  margin: 0 0 5px;
  font-size: 17px;
  font-weight: 600;
}
.card-header p {
  margin: 0;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}
.access-info {
  margin-bottom: 22px;
}
.profile-form {
  max-width: 620px;
  padding-top: 8px;
}
.field-hint {
  margin-top: 5px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--el-text-color-secondary);
}
.form-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: flex-end;
  padding-top: 18px;
  border-top: 1px solid var(--el-border-color-lighter);
}
.loading-state {
  padding: 50px 20px;
  color: var(--el-text-color-secondary);
  text-align: center;
}
.error-state {
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: flex-start;
  max-width: 820px;
}

@media (width <= 600px) {
  .card-header {
    align-items: flex-start;
  }
  .form-actions {
    flex-direction: column-reverse;
  }
  .form-actions .el-button {
    width: 100%;
    margin-left: 0;
  }
}
</style>
