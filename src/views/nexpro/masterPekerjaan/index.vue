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
            <el-table v-if="pekerjaanList.length > 0" :data="pekerjaanList" style="width: 100%">
              <el-table-column prop="kode" label="Kode Pekerjaan" width="120" />
              <el-table-column prop="nama" label="Nama Pekerjaan" />
              <el-table-column prop="status" label="Status" width="120">
                <template #default="scope">
                  <el-tag :type="scope.row.status === 'Aktif' ? 'success' : 'danger'">
                    {{ scope.row.status }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="created_at" label="Dibuat Pada" width="150" />
              <el-table-column label="Aksi" width="120">
                <template #default="scope">
                  <el-button size="small" type="primary" @click="editItem(scope.row as MasterPekerjaan)"
                    >Edit</el-button
                  >
                  <el-button size="small" type="danger" @click="deleteItem(scope.row as MasterPekerjaan)"
                    >Hapus</el-button
                  >
                </template>
              </el-table-column>
            </el-table>
            <div v-else class="empty-state">Belum ada data pekerjaan.</div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { NexproAPI, type MasterPekerjaan } from '@/api/nexpro'

const loading = ref(false)
const error = ref<string | null>(null)
const searchQuery = ref('')
const pekerjaanList = ref<MasterPekerjaan[]>([])

const loadData = async () => {
  loading.value = true
  error.value = null
  try {
    const res = await NexproAPI.getPekerjaan({ active_only: true })
    pekerjaanList.value = res || []
  } catch (e: any) {
    error.value = e?.message || 'Gagal memuat data pekerjaan'
  } finally {
    loading.value = false
  }
}

const addItem = () => ElMessage.info('Endpoint POST /api/nexpro/master-pekerjaan diperlukan dari backend')
const editItem = (item: MasterPekerjaan) => ElMessage.info(`Edit pekerjaan: ${item.nama}`)
const deleteItem = (item: MasterPekerjaan) => {
  ElMessageBox.confirm(`Hapus pekerjaan ${item.nama}?`, 'Konfirmasi', {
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
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}
</style>
