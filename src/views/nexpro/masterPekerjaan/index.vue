<template>
  <div class="nexpro-master-pekerjaan">
    <div class="page-header">
      <h1>Master Data Pekerjaan & RAB</h1>
      <p>Katalog jenis pekerjaan dan Rencana Anggaran Biaya (RAB) untuk proyek NEXPRO</p>
    </div>

    <div v-if="loading" class="loading-state">Memuat data pekerjaan...</div>

    <div v-else-if="error" class="error-state">
      <div class="error-message">{{ error }}</div>
      <el-button type="primary" @click="loadData">Coba Lagi</el-button>
    </div>

    <div v-else>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-card>
            <template #header>
              <div class="card-header">
                <el-input v-model="searchQuery" placeholder="Cari pekerjaan..." clearable size="small" />
                <el-button type="primary" @click="addItem">Tambah Pekerjaan</el-button>
              </div>
            </template>

            <el-table v-if="filteredPekerjaan.length > 0" :data="filteredPekerjaan" class="pekerjaan-table">
              <el-table-column prop="kode" label="Kode" width="88" />
              <el-table-column prop="nama" label="Nama Pekerjaan" min-width="130" />
              <el-table-column prop="status" label="Status" width="80" align="center">
                <template #default="scope">
                  <el-tag size="small" :type="scope.row.status === 'Aktif' ? 'success' : 'danger'">
                    {{ scope.row.status }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="Aksi" width="112" align="center">
                <template #default="scope">
                  <div class="action-buttons">
                    <el-button
                      size="small"
                      type="primary"
                      :disabled="scope.row.company_id == null"
                      :title="scope.row.company_id == null ? 'Katalog bersama tidak dapat diubah' : undefined"
                      @click="editItem(scope.row as MasterPekerjaan)"
                    >
                      Edit
                    </el-button>
                    <el-button
                      size="small"
                      type="danger"
                      :disabled="scope.row.company_id == null"
                      :title="scope.row.company_id == null ? 'Katalog bersama tidak dapat dihapus' : undefined"
                      @click="deleteItem(scope.row as MasterPekerjaan)"
                    >
                      Hapus
                    </el-button>
                  </div>
                </template>
              </el-table-column>
            </el-table>

            <div v-else class="empty-state">
              {{ searchQuery ? 'Data pekerjaan tidak ditemukan.' : 'Belum ada data pekerjaan.' }}
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="min(500px, calc(100vw - 24px))" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="formRules" label-position="top">
        <el-form-item label="Nama Pekerjaan" prop="nama">
          <el-input v-model.trim="form.nama" placeholder="Masukkan nama pekerjaan" />
        </el-form-item>

        <el-form-item v-if="formMethod === 'update'" label="Status" prop="status">
          <el-select v-model="form.status" style="width: 100%">
            <el-option label="Aktif" value="Aktif" />
            <el-option label="Nonaktif" value="Nonaktif" />
          </el-select>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">Batal</el-button>
        <el-button type="primary" :loading="saving" @click="saveItem"> Simpan </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { NexproAPI, type MasterPekerjaan } from '@/api/nexpro'

const loading = ref(false)
const saving = ref(false)
const error = ref<string | null>(null)
const searchQuery = ref('')
const pekerjaanList = ref<MasterPekerjaan[]>([])

const dialogVisible = ref(false)
const formRef = ref<any>(null)
const formMethod = ref<'create' | 'update'>('create')
const selectedId = ref<number | null>(null)

const form = ref({
  nama: '',
  status: 'Aktif' as 'Aktif' | 'Nonaktif',
})

const dialogTitle = computed(() => (formMethod.value === 'create' ? 'Tambah Jenis Pekerjaan' : 'Edit Jenis Pekerjaan'))

const formRules = {
  nama: [{ required: true, message: 'Nama pekerjaan wajib diisi', trigger: 'blur' }],
}

const filteredPekerjaan = computed(() => {
  const keyword = searchQuery.value.trim().toLowerCase()

  if (!keyword) {
    return pekerjaanList.value
  }

  return pekerjaanList.value.filter(
    item => item.kode.toLowerCase().includes(keyword) || item.nama.toLowerCase().includes(keyword)
  )
})

const loadData = async () => {
  loading.value = true
  error.value = null

  try {
    const res = await NexproAPI.getPekerjaan({ active_only: true })
    pekerjaanList.value = Array.isArray(res) ? res : []
  } catch (e: any) {
    error.value = e?.message || 'Gagal memuat data pekerjaan'
  } finally {
    loading.value = false
  }
}

const resetForm = () => {
  form.value = {
    nama: '',
    status: 'Aktif',
  }
  selectedId.value = null
  formRef.value?.clearValidate()
}

const addItem = () => {
  formMethod.value = 'create'
  resetForm()
  dialogVisible.value = true
}

const editItem = (item: MasterPekerjaan) => {
  formMethod.value = 'update'
  selectedId.value = item.id

  form.value = {
    nama: item.nama,
    status: item.status,
  }

  dialogVisible.value = true
}

const saveItem = async () => {
  if (!formRef.value || saving.value) {
    return
  }

  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) {
    return
  }

  saving.value = true

  try {
    if (formMethod.value === 'create') {
      await NexproAPI.createPekerjaan({
        nama: form.value.nama,
      })

      ElMessage.success('Jenis pekerjaan berhasil ditambahkan')
    } else {
      if (selectedId.value === null) {
        return
      }

      await NexproAPI.updatePekerjaan(selectedId.value, {
        nama: form.value.nama,
        status: form.value.status,
      })

      ElMessage.success('Jenis pekerjaan berhasil diperbarui')
    }

    dialogVisible.value = false
    await loadData()
  } catch (e: any) {
    ElMessage.error(e?.message || 'Gagal menyimpan jenis pekerjaan')
  } finally {
    saving.value = false
  }
}

const deleteItem = (item: MasterPekerjaan) => {
  ElMessageBox.confirm(`Hapus pekerjaan "${item.nama}"?`, 'Konfirmasi Hapus', {
    confirmButtonText: 'Hapus',
    cancelButtonText: 'Batal',
    type: 'warning',
  })
    .then(async () => {
      try {
        await NexproAPI.deletePekerjaan(item.id)
        ElMessage.success('Proses penghapusan pekerjaan berhasil')
        await loadData()
      } catch (e: any) {
        ElMessage.error(e?.message || 'Gagal menghapus pekerjaan')
      }
    })
    .catch(() => {})
}

onMounted(loadData)
</script>

<style scoped lang="scss">
.nexpro-master-pekerjaan {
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
.error-state,
.empty-state {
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
  gap: 16px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}
.card-header .el-input {
  max-width: 320px;
}
.pekerjaan-table {
  width: 100%;
}
.action-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  justify-content: center;
}
.action-buttons .el-button {
  margin-left: 0;
}

@media (width <= 600px) {
  .nexpro-master-pekerjaan {
    padding: 12px;
  }
  .page-header {
    margin-bottom: 14px;
    h1 {
      font-size: 18px;
    }
    p {
      font-size: 12px;
    }
  }
  .card-header {
    flex-direction: column;
    gap: 10px;
    align-items: stretch;
    margin-bottom: 8px;
  }
  .card-header .el-input {
    max-width: 100%;
  }
  .pekerjaan-table :deep(.el-table__cell) {
    padding: 8px 4px;
    font-size: 12px;
  }
  .pekerjaan-table :deep(.cell) {
    padding: 0 4px;
    overflow-wrap: anywhere;
  }
  .action-buttons .el-button {
    padding: 5px 8px;
    font-size: 11px;
  }
}
</style>
