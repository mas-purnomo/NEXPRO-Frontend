<template>
  <div class="nexpro-master-pelaksana">
    <div class="page-header">
      <h1>Master Pelaksana</h1>
      <p>Kelola data pelaksana lapangan perusahaan.</p>
    </div>

    <div v-if="loading" class="loading-state">Memuat data pelaksana...</div>

    <div v-else-if="error" class="error-state">
      <div class="error-message">{{ error }}</div>
      <el-button type="primary" @click="loadData">Coba Lagi</el-button>
    </div>

    <el-card v-else>
      <template #header>
        <div class="card-header">
          <el-input
            v-model="searchQuery"
            placeholder="Cari kode, nama, email, atau telepon..."
            clearable
            style="max-width: 360px"
          />
          <el-button v-if="canManage" type="primary" @click="openAdd"> Tambah Pelaksana </el-button>
        </div>
      </template>

      <el-table :data="filteredPelaksana" stripe style="width: 100%">
        <el-table-column prop="kode_pelaksana" label="Kode Pelaksana" width="150" />
        <el-table-column prop="nama" label="Nama Pelaksana" min-width="190" />

        <el-table-column prop="email" label="Email" min-width="190">
          <template #default="scope">
            {{ scope.row.email || '-' }}
          </template>
        </el-table-column>

        <el-table-column prop="no_telp" label="Nomor Telepon" min-width="150">
          <template #default="scope">
            {{ scope.row.no_telp || '-' }}
          </template>
        </el-table-column>

        <el-table-column label="Dibuat Pada" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.created_at) }}
          </template>
        </el-table-column>

        <el-table-column v-if="canManage" label="Aksi" width="150" fixed="right">
          <template #default="scope">
            <el-button size="small" type="primary" @click="openEdit(scope.row as Pelaksana)"> Edit </el-button>
            <el-button size="small" type="danger" @click="hapusPelaksana(scope.row as Pelaksana)"> Hapus </el-button>
          </template>
        </el-table-column>

        <template #empty>
          <el-empty description="Belum ada data pelaksana." />
        </template>
      </el-table>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? 'Edit Pelaksana' : 'Tambah Pelaksana'"
      width="520px"
      destroy-on-close
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
        <el-form-item label="Nama Pelaksana" prop="nama">
          <el-input v-model="form.nama" placeholder="Masukkan nama pelaksana" maxlength="150" show-word-limit />
        </el-form-item>

        <el-form-item label="Email" prop="email">
          <el-input v-model="form.email" placeholder="Masukkan alamat email (opsional)" maxlength="150" />
        </el-form-item>

        <el-form-item label="Nomor Telepon" prop="no_telp">
          <el-input v-model="form.no_telp" placeholder="Masukkan nomor telepon (opsional)" maxlength="30" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button :disabled="saving" @click="dialogVisible = false"> Batal </el-button>
        <el-button type="primary" :loading="saving" @click="savePelaksana"> Simpan </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { NexproAPI, type Pelaksana } from '@/api/nexpro'
import { useUserStore } from '@/stores/modules/user'

const userStore = useUserStore()

const canManage = computed(() => userStore.userInfo?.role === 'Bos')

const loading = ref(false)
const saving = ref(false)
const error = ref<string | null>(null)
const searchQuery = ref('')
const pelaksanaList = ref<Pelaksana[]>([])

const dialogVisible = ref(false)
const isEdit = ref(false)
const editingId = ref<number | null>(null)
const formRef = ref<FormInstance>()

const form = reactive({
  nama: '',
  email: '',
  no_telp: '',
})

const rules: FormRules = {
  nama: [{ required: true, message: 'Nama pelaksana wajib diisi', trigger: 'blur' }],
  email: [{ type: 'email', message: 'Format email tidak valid', trigger: ['blur', 'change'] }],
}

const filteredPelaksana = computed(() => {
  const keyword = searchQuery.value.trim().toLowerCase()

  if (!keyword) {
    return pelaksanaList.value
  }

  return pelaksanaList.value.filter(item =>
    [item.kode_pelaksana, item.nama, item.email || '', item.no_telp || ''].some(value =>
      value.toLowerCase().includes(keyword)
    )
  )
})

const loadData = async () => {
  loading.value = true
  error.value = null

  try {
    pelaksanaList.value = (await NexproAPI.getPelaksana()) || []
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : 'Gagal memuat data pelaksana'
  } finally {
    loading.value = false
  }
}

const resetForm = () => {
  form.nama = ''
  form.email = ''
  form.no_telp = ''
  editingId.value = null
  isEdit.value = false
  formRef.value?.clearValidate()
}

const openAdd = () => {
  if (!canManage.value) {
    ElMessage.error('Hanya Bos yang dapat menambah pelaksana')
    return
  }

  resetForm()
  dialogVisible.value = true
}

const openEdit = (item: Pelaksana) => {
  if (!canManage.value) {
    ElMessage.error('Hanya Bos yang dapat mengedit pelaksana')
    return
  }

  resetForm()
  isEdit.value = true
  editingId.value = item.id
  form.nama = item.nama
  form.email = item.email || ''
  form.no_telp = item.no_telp || ''
  dialogVisible.value = true
}

const savePelaksana = async () => {
  if (!canManage.value || !formRef.value || saving.value) {
    return
  }

  const valid = await formRef.value.validate().catch(() => false)

  if (!valid) {
    return
  }

  saving.value = true

  const payload = {
    nama: form.nama.trim(),
    email: form.email.trim() || undefined,
    no_telp: form.no_telp.trim() || undefined,
  }

  try {
    if (isEdit.value && editingId.value !== null) {
      await NexproAPI.updatePelaksana(editingId.value, payload)
      ElMessage.success('Data pelaksana berhasil diperbarui')
    } else {
      await NexproAPI.createPelaksana(payload)
      ElMessage.success('Pelaksana berhasil ditambahkan')
    }

    dialogVisible.value = false
    await loadData()
  } catch (e: unknown) {
    ElMessage.error(e instanceof Error ? e.message : 'Gagal menyimpan data pelaksana')
  } finally {
    saving.value = false
  }
}

const hapusPelaksana = async (item: Pelaksana) => {
  if (!canManage.value) {
    ElMessage.error('Hanya Bos yang dapat menghapus pelaksana')
    return
  }

  try {
    await ElMessageBox.confirm(
      `Data pelaksana "${item.nama}" akan dihapus permanen jika belum digunakan.`,
      'Konfirmasi Penghapusan',
      {
        confirmButtonText: 'Hapus',
        cancelButtonText: 'Batal',
        type: 'warning',
      }
    )

    await NexproAPI.deletePelaksana(item.id)
    ElMessage.success('Data pelaksana berhasil dihapus')
    await loadData()
  } catch (e: unknown) {
    if (e !== 'cancel' && e !== 'close') {
      ElMessage.error(e instanceof Error ? e.message : 'Gagal menghapus data pelaksana')
    }
  }
}

const formatDate = (value?: string | null) => {
  if (!value) {
    return '-'
  }

  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '-' : date.toLocaleString('id-ID')
}

onMounted(loadData)
</script>

<style scoped lang="scss">
.nexpro-master-pelaksana {
  padding: 20px;
}
.page-header {
  margin-bottom: 24px;
  h1 {
    margin: 0;
    font-size: 24px;
    font-weight: 700;
    color: #303133;
  }
  p {
    margin: 4px 0 0;
    color: #909399;
  }
}
.loading-state,
.error-state {
  padding: 40px;
  color: #909399;
  text-align: center;
}
.error-message {
  margin-bottom: 12px;
  color: #f56c6c;
}
.card-header {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
}
</style>
