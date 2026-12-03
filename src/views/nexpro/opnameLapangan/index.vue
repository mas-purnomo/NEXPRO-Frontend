<template>
  <div class="nexpro-opname-lapangan">
    <div class="page-header">
      <h1>Opname Lapangan</h1>
      <p>Pengadaan data opname material di lokasi proyek NEXPRO</p>
    </div>

    <div v-if="loading" class="loading-state">Memuat data opname...</div>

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
                <el-button type="primary" @click="mulaiOpname">Mulai Opname</el-button>
              </div>
            </template>
            <el-table v-if="progressList.length > 0" :data="progressList" style="width: 100%">
              <el-table-column prop="tanggal" label="Tanggal Opname" width="150" />
              <el-table-column prop="proyek" label="Proyek" />
              <el-table-column prop="lokasi" label="Lokasi Opname" />
              <el-table-column prop="pelapor" label="Petugas Opname" />
              <el-table-column prop="volume" label="Volume" width="100" />
              <el-table-column prop="satuan" label="Satuan" width="100" />
              <el-table-column prop="keterangan" label="Keterangan" />
              <el-table-column label="Aksi" width="120">
                <template #default="scope">
                  <el-button size="small" type="primary" @click="detailOpname(scope.row as ProgressReport)"
                    >Detail</el-button
                  >
                </template>
              </el-table-column>
            </el-table>
            <div v-else class="empty-state">Belum ada data opname lapangan.</div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { NexproAPI, type ProgressReport } from '@/api/nexpro'

const loading = ref(false)
const error = ref<string | null>(null)
const progressList = ref<ProgressReport[]>([])

const loadData = async () => {
  loading.value = true
  error.value = null
  try {
    const res = await NexproAPI.getProgressReports()
    progressList.value = res || []
  } catch (e: any) {
    error.value = e?.message || 'Gagal memuat data opname'
  } finally {
    loading.value = false
  }
}

const mulaiOpname = () => ElMessage.info('Endpoint POST /api/nexpro/progress-reports diperlukan dari backend')
const detailOpname = (row: ProgressReport) => ElMessage.info(`Detail opname ${row.tanggal} - ${row.pekerjaan}`)
</script>

<style scoped lang="scss">
.nexpro-opname-lapangan {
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
