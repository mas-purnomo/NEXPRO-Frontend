<template>
  <div class="nexpro-master-proyek">
    <div class="page-header">
      <h1>Nama Proyek</h1>
      <p>Kelola daftar proyek perusahaan.</p>
    </div>

    <div v-if="loading" class="loading-state">Memuat data proyek...</div>

    <div v-else-if="error" class="error-state">
      <div class="error-message">{{ error }}</div>
      <el-button type="primary" @click="loadData">Coba Lagi</el-button>
    </div>

    <el-card v-else>
      <template #header>
        <div class="card-header">
          <el-input
            v-model="searchQuery"
            placeholder="Cari kode, nama, atau lokasi proyek..."
            clearable
            style="max-width: 360px"
          />
          <el-button type="primary" @click="openAdd"> Tambah Proyek </el-button>
        </div>
      </template>

      <el-table :data="filteredProjects" stripe style="width: 100%">
        <el-table-column prop="kode" label="Kode Proyek" width="140" />
        <el-table-column prop="nama" label="Nama Proyek" min-width="200" />
        <el-table-column prop="lokasi" label="Lokasi" min-width="180">
          <template #default="scope">
            {{ scope?.row?.lokasi || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="Status" width="120">
          <template #default="scope">
            <el-tag :type="statusType(scope?.row?.status)">
              {{ scope?.row?.status || '-' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="Dibuat Pada" width="170">
          <template #default="scope">
            {{ scope?.row ? formatDate(scope.row.created_at) : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="Aksi" width="190" fixed="right">
          <template #default="scope">
            <template v-if="scope?.row?.status === 'Nonaktif'">
              <el-button size="small" type="success" @click="activateProject(scope.row as Project)">
                Aktifkan
              </el-button>
            </template>
            <template v-else>
              <el-button size="small" type="primary" @click="scope?.row && openEdit(scope.row as Project)">
                Edit
              </el-button>
              <el-button size="small" type="danger" @click="scope?.row && deactivateProject(scope.row as Project)">
                Nonaktifkan
              </el-button>
            </template>
          </template>
        </el-table-column>

        <template #empty>
          <el-empty description="Belum ada data proyek." />
        </template>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="isEdit ? 'Edit Proyek' : 'Tambah Proyek'" width="520px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
        <el-form-item label="Nama Proyek" prop="nama">
          <el-input v-model="form.nama" placeholder="Masukkan nama proyek" />
        </el-form-item>

        <el-form-item label="Lokasi">
          <el-input v-model="form.lokasi" placeholder="Masukkan lokasi proyek" />
        </el-form-item>

        <el-form-item v-if="isEdit" label="Status">
          <el-select v-model="form.status" style="width: 100%">
            <el-option label="Aktif" value="Aktif" />
            <el-option label="Selesai" value="Selesai" />
            <el-option label="Nonaktif" value="Nonaktif" />
          </el-select>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">Batal</el-button>
        <el-button type="primary" :loading="saving" @click="saveProject"> Simpan </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { NexproAPI, type Project } from '@/api/nexpro'
import { useUserStore } from '@/stores/modules/user'

const userStore = useUserStore()
const isBos = computed(() => {
  if (!userStore.userInfo) {
    return false
  }
  return userStore.userInfo.role === 'Bos'
})
const canManageProject = computed(() => isBos.value)

const loading = ref(false)
const saving = ref(false)
const error = ref<string | null>(null)
const searchQuery = ref('')
const projects = ref<Project[]>([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const editingId = ref<number | null>(null)
const formRef = ref<FormInstance>()

const form = reactive({
  nama: '',
  lokasi: '',
  status: 'Aktif' as Project['status'],
})

const rules: FormRules = {
  nama: [{ required: true, message: 'Nama proyek wajib diisi', trigger: 'blur' }],
}

const filteredProjects = computed(() => {
  const keyword = searchQuery.value.trim().toLowerCase()

  if (!keyword) {
    return projects.value
  }

  return projects.value.filter(item =>
    [item.kode, item.nama, item.lokasi || ''].some(value => value.toLowerCase().includes(keyword))
  )
})

const loadData = async () => {
  loading.value = true
  error.value = null

  try {
    projects.value = (await NexproAPI.getProjects({ active_only: false })) || []
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : 'Gagal memuat data proyek'
  } finally {
    loading.value = false
  }
}

const resetForm = () => {
  form.nama = ''
  form.lokasi = ''
  form.status = 'Aktif'
  editingId.value = null
  isEdit.value = false
  formRef.value?.clearValidate()
}

const openAdd = () => {
  // Hanya Bos yang bisa menambah proyek
  if (!isBos.value) {
    ElMessage.error('Hanya Bos yang dapat menambah proyek')
    return
  }
  resetForm()
  dialogVisible.value = true
}

const openEdit = (item: Project) => {
  // Hanya Bos yang bisa edit proyek
  if (!isBos.value) {
    ElMessage.error('Hanya Bos yang dapat mengedit proyek')
    return
  }
  resetForm()
  isEdit.value = true
  editingId.value = item.id
  form.nama = item.nama
  form.lokasi = item.lokasi || ''
  dialogVisible.value = true
}

const saveProject = async () => {
  if (!formRef.value) {
    return
  }

  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) {
    return
  }

  saving.value = true

  try {
    if (isEdit.value && editingId.value !== null) {
      await NexproAPI.updateProject(editingId.value, {
        nama: form.nama.trim(),
        lokasi: form.lokasi.trim() || undefined,
        status: form.status,
      })
      ElMessage.success('Data proyek berhasil diperbarui')
    } else {
      await NexproAPI.createProject({
        nama: form.nama.trim(),
        lokasi: form.lokasi.trim() || undefined,
      })
      ElMessage.success('Proyek berhasil ditambahkan')
    }

    dialogVisible.value = false
    await loadData()
  } catch (e: unknown) {
    ElMessage.error(e instanceof Error ? e.message : 'Gagal menyimpan data proyek')
  } finally {
    saving.value = false
  }
}

const deactivateProject = async (item: Project) => {
  // Hanya Bos yang bisa nonaktifkan proyek
  if (!isBos.value) {
    ElMessage.error('Hanya Bos yang dapat menonaktifkan proyek')
    return
  }
  try {
    await ElMessageBox.confirm(
      `Proyek "${item.nama}" akan dinonaktifkan. Data dan riwayat proyek tidak dihapus.`,
      'Konfirmasi Penonaktifan',
      {
        confirmButtonText: 'Nonaktifkan',
        cancelButtonText: 'Batal',
        type: 'warning',
      }
    )

    await NexproAPI.deleteProject(item.id)
    ElMessage.success('Proyek berhasil dinonaktifkan')
    await loadData()
  } catch (e: unknown) {
    if (e !== 'cancel' && e !== 'close') {
      ElMessage.error(e instanceof Error ? e.message : 'Gagal menonaktifkan proyek')
    }
  }
}

const activateProject = async (item: Project) => {
  if (!isBos.value) {
    ElMessage.error('Hanya Bos yang dapat mengaktifkan proyek')
    return
  }

  try {
    await ElMessageBox.confirm(`Proyek "${item.nama}" akan diaktifkan kembali.`, 'Konfirmasi Aktivasi', {
      confirmButtonText: 'Aktifkan',
      cancelButtonText: 'Batal',
      type: 'success',
    })

    await NexproAPI.updateProject(item.id, {
      status: 'Aktif',
    })

    ElMessage.success('Proyek berhasil diaktifkan kembali')
    await loadData()
  } catch (e: unknown) {
    if (e !== 'cancel' && e !== 'close') {
      ElMessage.error(e instanceof Error ? e.message : 'Gagal mengaktifkan proyek')
    }
  }
}
const statusType = (status: string) => {
  if (status === 'Aktif') {
    return 'success'
  }
  if (status === 'Selesai') {
    return 'info'
  }
  return 'danger'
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
.nexpro-master-proyek {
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
