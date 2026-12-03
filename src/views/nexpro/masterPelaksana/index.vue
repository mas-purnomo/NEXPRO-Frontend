<template>
  <div class="nexpro-master-pelaksana">
    <div class="page-header">
      <h1>Master Pelaksana</h1>
      <p>Data pelaksana lapangan yang terdaftar di perusahaan NEXPRO</p>
    </div>

    <div v-if="loading" class="loading-state">Memuat data pelaksana...</div>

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
                <el-button type="primary" @click="tambahPelaksana">Tambah Pelaksana</el-button>
              </div>
            </template>
            <el-table v-if="pelaksanaList.length > 0" :data="pelaksanaList" style="width: 100%">
              <el-table-column prop="kode_pelaksana" label="Kode Pelaksana" width="120" />
              <el-table-column prop="nama" label="Nama Pelaksana" />
              <el-table-column prop="email" label="Email" />
              <el-table-column prop="user_id" label="User ID" width="100" />
              <el-table-column prop="company_id" label="Perusahaan ID" width="120" />
              <el-table-column prop="created_at" label="Dibuat Pada" width="150" />
              <el-table-column label="Aksi" width="120">
                <template #default="scope">
                  <el-button size="small" type="primary" @click="editPelaksana(scope.row as Pelaksana)">Edit</el-button>
                  <el-button size="small" type="danger" @click="hapusPelaksana(scope.row as Pelaksana)"
                    >Hapus</el-button
                  >
                </template>
              </el-table-column>
            </el-table>
            <div v-else class="empty-state">Belum ada data pelaksana.</div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { NexproAPI, type Pelaksana } from '@/api/nexpro'

const loading = ref(false)
const error = ref<string | null>(null)
const pelaksanaList = ref<Pelaksana[]>([])

const loadData = async () => {
  loading.value = true
  error.value = null
  try {
    const res = await NexproAPI.getPelaksana()
    pelaksanaList.value = res || []
  } catch (e: any) {
    error.value = e?.message || 'Gagal memuat data pelaksana'
  } finally {
    loading.value = false
  }
}

const tambahPelaksana = () => ElMessage.info('Endpoint POST /api/nexpro/pelaksana diperlukan dari backend')
const editPelaksana = (row: Pelaksana) => ElMessage.info(`Edit pelaksana: ${row.nama}`)
const hapusPelaksana = (row: Pelaksana) => {
  ElMessageBox.confirm(`Hapus pelaksana ${row.nama}?`, 'Konfirmasi', {
    confirmButtonText: 'Hapus',
    cancelButtonText: 'Batal',
    type: 'warning',
  })
    .then(() => {
      ElMessage.success('Endpoint DELETE diperlukan dari backend')
    })
    .catch(() => {})
}

onMounted(() => {
  loadData()
})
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
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}
</style>
