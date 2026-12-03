<template>
  <div class="nexpro-material-diterima">
    <div class="page-header">
      <h1>Material Diterima</h1>
      <p>Pencatatan penerimaan material ke lokasi proyek NEXPRO</p>
    </div>

    <div v-if="loading" class="loading-state">Memuat data transaksi material...</div>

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
                <el-button type="primary" @click="addPenerimaan">Terima Material Baru</el-button>
              </div>
            </template>
            <el-table v-if="transaksiList.length > 0" :data="transaksiList" style="width: 100%">
              <el-table-column prop="tanggal" label="Tanggal Terima" width="150" />
              <el-table-column prop="material" label="Material" />
              <el-table-column prop="jenis" label="Jenis" width="100" />
              <el-table-column prop="jumlah" label="Jumlah" width="120" />
              <el-table-column prop="satuan" label="Satuan" width="100" />
              <el-table-column prop="keterangan" label="Keterangan" />
              <el-table-column label="Aksi" width="100">
                <template #default>
                  <el-button size="small" type="primary" @click="verifikasi">Verifikasi</el-button>
                </template>
              </el-table-column>
            </el-table>
            <div v-else class="empty-state">Belum ada data transaksi material.</div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { NexproAPI, type MaterialTransaction } from '@/api/nexpro'

const loading = ref(false)
const error = ref<string | null>(null)
const transaksiList = ref<MaterialTransaction[]>([])

const loadData = async () => {
  loading.value = true
  error.value = null
  try {
    const res = await NexproAPI.getMaterialTransactions({ jenis: 'Masuk' })
    transaksiList.value = res || []
  } catch (e: any) {
    error.value = e?.message || 'Gagal memuat data transaksi material'
  } finally {
    loading.value = false
  }
}

const addPenerimaan = () => ElMessage.info('Endpoint POST /api/nexpro/material-transactions diperlukan dari backend')
const verifikasi = () => ElMessage.info('Endpoint verifikasi diperlukan dari backend')
</script>

<style scoped lang="scss">
.nexpro-material-diterima {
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
