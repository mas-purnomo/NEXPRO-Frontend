<template>
  <div class="nexpro-dokumentasi-lapangan">
    <div class="page-header">
      <h1>Dokumentasi Lapangan</h1>
      <p>Upload dan kelola dokumentasi foto hasil pekerjaan di lapangan NEXPRO</p>
    </div>

    <div v-if="loading" class="loading-state">Memuat data dokumentasi...</div>

    <div v-else-if="error" class="error-state">
      <div class="error-message">{{ error }}</div>
      <el-button type="primary" @click="loadData">Coba Lagi</el-button>
    </div>

    <div v-else>
      <el-row :gutter="20">
        <el-col :span="16">
          <el-card>
            <template #header>
              <div class="card-header">
                <el-button type="primary" @click="uploadFoto">Upload Foto Lapangan</el-button>
              </div>
            </template>
            <el-table v-if="photoList.length > 0" :data="photoList" style="width: 100%">
              <el-table-column prop="received_at" label="Tanggal" width="150" />
              <el-table-column prop="lokasi" label="Lokasi" />
              <el-table-column prop="keterangan" label="Deskripsi" />
              <el-table-column prop="original_filename" label="Berkas" />
              <el-table-column label="Aksi" width="100">
                <template #default="scope">
                  <el-button size="small" type="primary" @click="lihatFoto(scope.row as PhotoDocumentation)"
                    >Lihat</el-button
                  >
                </template>
              </el-table-column>
            </el-table>
            <div v-else class="empty-state">Belum ada data dokumentasi foto.</div>
          </el-card>
        </el-col>

        <el-col :span="8">
          <el-card>
            <template #header>
              <span>Statistik Dokumentasi</span>
            </template>
            <div class="stats-grid">
              <div class="stat-item">
                <div class="stat-value">{{ photoList.length }}</div>
                <div class="stat-label">Total Foto</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">-</div>
                <div class="stat-label">Proyek Terkait</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { NexproAPI, type PhotoDocumentation } from '@/api/nexpro'

const loading = ref(false)
const error = ref<string | null>(null)
const photoList = ref<PhotoDocumentation[]>([])

const loadData = async () => {
  loading.value = true
  error.value = null
  try {
    const res = await NexproAPI.getPhotoDocumentation()
    photoList.value = res || []
  } catch (e: any) {
    error.value = e?.message || 'Gagal memuat data dokumentasi'
  } finally {
    loading.value = false
  }
}

const uploadFoto = () => ElMessage.info('Endpoint POST /api/nexpro/photo-documentation diperlukan dari backend')
const lihatFoto = (row: PhotoDocumentation) =>
  ElMessage.info(`Melihat foto: ${row.original_filename || row.photo_path}`)

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.nexpro-dokumentasi-lapangan {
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
.stats-grid {
  display: flex;
  gap: 16px;
}
.stat-item {
  padding: 16px;
  text-align: center;
  background: #f8f9fa;
  border-radius: 8px;
}
.stat-value {
  font-size: 20px;
  font-weight: 700;
  color: #409eff;
}
.stat-label {
  font-size: 12px;
  color: #909399;
}
</style>
