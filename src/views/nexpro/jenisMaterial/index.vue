<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ElMessage, ElTag } from 'element-plus'
import { NexproAPI, type MasterMaterial } from '@/api/nexpro'

const loading = ref(false)
const error = ref<string | null>(null)
const searchQuery = ref('')

const materialList = ref<MasterMaterial[]>([])
const dialogVisible = ref(false)
const dialogTitle = ref('')
const form = ref<Partial<MasterMaterial>>({})
const formLoading = ref(false)
const formMethod = ref<'create' | 'update'>('create')
const idToDelete = ref<number | null>(null)

// Filtered materials computed
const filteredMaterials = computed(() => {
  const keyword = searchQuery.value.trim().toLowerCase()

  if (!keyword) {
    return materialList.value
  }

  return materialList.value.filter(item =>
    [item.kode, item.nama, item.status].some(value =>
      String(value ?? '')
        .toLowerCase()
        .includes(keyword)
    )
  )
})

const loadData = async () => {
  loading.value = true
  error.value = null

  try {
    const res = await NexproAPI.getMaterials({ active_only: true })
    // Filter hanya status 'Aktif' karena backend tidak mendefinisikan parameter active_only
    materialList.value = Array.isArray(res) ? res.filter(item => item.status === 'Aktif') : []
  } catch (e: any) {
    error.value = e?.message || 'Gagal memuat katalog material'
    console.error('Error loading materials:', e)
    ElMessage.error('Gagal memuat data, cek koneksi ke backend')
  } finally {
    loading.value = false
  }
}

const openDialog = (method: 'create' | 'update', id?: number) => {
  formMethod.value = method

  if (method === 'create') {
    dialogTitle.value = 'Tambah Jenis Material'
    form.value = {
      nama: '',
      status: 'Aktif',
      habis_pakai: 0,
    }
  } else if (id !== undefined) {
    const found = materialList.value.find(item => item.id === id)
    if (!found) {
      return
    }

    dialogTitle.value = 'Ubah Jenis Material'
    form.value = { ...found }
  }

  dialogVisible.value = true
}

const closeDialog = () => {
  dialogVisible.value = false
  formLoading.value = false
  form.value = {}
  formMethod.value = 'create'
}

const saveMaterial = async () => {
  if (formLoading.value) {
    return
  }

  formLoading.value = true
  error.value = null

  try {
    if (formMethod.value === 'create') {
      await NexproAPI.createMaterial({
        nama: form.value.nama,
        habis_pakai: form.value.habis_pakai ?? 0,
      })
      ElMessage.success('Jenis material berhasil ditambahkan')
    } else {
      const id = form.value.id
      if (id === undefined) {
        throw new Error('ID material tidak ditemukan')
      }

      await NexproAPI.updateMaterial(id, {
        nama: form.value.nama,
        status: form.value.status,
        habis_pakai: form.value.habis_pakai ?? 0,
      })
      ElMessage.success('Jenis material berhasil diperbarui')
    }

    closeDialog()
    await loadData()
  } catch (e: any) {
    ElMessage.error(e?.message || 'Gagal menyimpan jenis material')
    console.error('Error saving material:', e)
  } finally {
    formLoading.value = false
  }
}

const deleteMaterial = async (id: number) => {
  if (!confirm('Apakah Anda yakin ingin menghapus jenis material ini?')) {
    return
  }

  try {
    await NexproAPI.deleteMaterial(id)
    ElMessage.success('Proses penghapusan material berhasil')
    await loadData()
  } catch (e: any) {
    ElMessage.error(e?.message || 'Gagal menghapus jenis material')
    console.error('Error deleting material:', e)
  }
}

onMounted(loadData)
</script>

<template>
  <div class="nexpro-jenis-material">
    <div class="page-header">
      <h1>Jenis Material</h1>
      <p>Daftar katalog jenis material NEXPRO</p>
    </div>

    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <el-input v-model="searchQuery" placeholder="Cari kode atau nama material..." clearable size="default" />
          <el-button type="primary" @click="openDialog('create')"> Tambah Jenis Material </el-button>
          <el-button type="primary" :loading="loading" @click="loadData"> Muat Ulang </el-button>
        </div>
      </template>

      <div v-if="loading" class="state-message">Memuat katalog material...</div>

      <div v-else-if="error" class="state-message error-message">
        <p>{{ error }}</p>
        <el-button type="primary" @click="loadData">Coba Lagi</el-button>
      </div>

      <el-table v-else :data="filteredMaterials" style="width: 100%" empty-text="Belum ada data jenis material.">
        <el-table-column prop="kode" label="Kode Material" width="160" />
        <el-table-column prop="nama" label="Nama Material" min-width="220" />
        <el-table-column prop="status" label="Status" width="130">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'Aktif' ? 'success' : 'danger'">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="Tanggal Dibuat" min-width="180" />
        <el-table-column label="Aksi" width="200">
          <template #default="scope">
            <el-button
              size="small"
              :disabled="scope.row.company_id == null"
              :title="scope.row.company_id == null ? 'Katalog bersama tidak dapat diubah' : undefined"
              @click="openDialog('update', scope.row.id)"
              >Edit</el-button
            >
            <el-button
              size="small"
              type="danger"
              :disabled="scope.row.company_id == null"
              :title="scope.row.company_id == null ? 'Katalog bersama tidak dapat dihapus' : undefined"
              @click="deleteMaterial(scope.row.id)"
              >Hapus</el-button
            >
          </template>
        </el-table-column>
      </el-table>

      <div class="table-footer">Jumlah data: {{ filteredMaterials.length }}</div>
    </el-card>
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px" destroy-on-close>
      <el-form :model="form" label-width="100px">
        <el-form-item label="Nama Material">
          <el-input v-model="form.nama" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="closeDialog">Batal</el-button>
        <el-button type="primary" :loading="formLoading" @click="saveMaterial">Simpan</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
.nexpro-jenis-material {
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
.card-header {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  .el-input {
    max-width: 360px;
  }
}
.state-message {
  padding: 40px;
  color: #909399;
  text-align: center;
}
.error-message {
  color: #f56c6c;
}
.table-footer {
  padding-top: 14px;
  font-size: 13px;
  color: #909399;
}
</style>
