<template>
  <div class="nexpro-rekapitulasi">
    <div class="page-header">
      <h1>Rekapitulasi Pelaksanaan</h1>
      <p>Ringkasan data pelaksanaan proyek NEXPRO</p>
    </div>

    <div class="summary-grid">
      <div class="summary-card">
        <div class="summary-header">
          <el-icon><MaterialDiterima /></el-icon>
          <span>Material Diterima</span>
        </div>
        <div class="summary-value" id="material-diterima-count">Memuat...</div>
        <div class="summary-change">Total material yang diterima di seluruh proyek</div>
      </div>

      <div class="summary-card">
        <div class="summary-header">
          <el-icon><OpnameLapangan /></el-icon>
          <span>Jumlah Opname</span>
        </div>
        <div class="summary-value" id="opname-lapangan-count">Memuat...</div>
        <div class="summary-change">Total opname lapangan tercatat</div>
      </div>

      <div class="summary-card">
        <div class="summary-header">
          <el-icon><Project /></el-icon>
          <span>Total Proyek</span>
        </div>
        <div class="summary-value" id="total-proyek-count">Memuat...</div>
        <div class="summary-change">Jumlah proyek aktif di sistem</div>
      </div>

      <div class="summary-card">
        <div class="summary-header">
          <el-icon><Setting /></el-icon>
          <span>Pelaksana</span>
        </div>
        <div class="summary-value" id="total-pelaksana-count">Memuat...</div>
        <div class="summary-change">Jumlah petugas pelaksana terdaftar</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { NexproAPI, type DashboardData } from '@/api/nexpro'

const loading = ref(false)
const error = ref<string | null>(null)

// Summary counts
const materialDiterimaCount = ref(0)
const opnameLapanganCount = ref(0)
const totalProyekCount = ref(0)
const totalPelaksanaCount = ref(0)

const loadData = async () => {
  loading.value = true
  error.value = null

  try {
    const dashboardData = await NexproAPI.getDashboard()

    materialDiterimaCount.value = dashboardData?.material_diterima ?? 0
    opnameLapanganCount.value = dashboardData?.opname_lapangan ?? 0
    totalProyekCount.value = dashboardData?.projects?.length ?? 0

    const pelaksanaList = await NexproAPI.getPelaksana()
    totalPelaksanaCount.value = pelaksanaList?.length ?? 0

    loading.value = false
  } catch (e: any) {
    error.value = e?.message || 'Gagal memuat data rekapitulasi'
    console.error('Error loading rekapitulasi:', e)
  } finally {
    loading.value = false
  }
}

// Panggil saat komponen dimuat
onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.nexpro-rekapitulasi {
  padding: 20px;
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
  .summary-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 16px;
    margin-bottom: 32px;
    .summary-card {
      padding: 24px;
      text-align: center;
      background: #ffffff;
      border-radius: 8px;
      box-shadow: 0 1px 2px rgb(0 0 0 / 5%);
      .summary-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 12px;
        el-icon {
          font-size: 20px;
          color: #409eff;
        }
      }
      .summary-value {
        margin-bottom: 8px;
        font-size: 28px;
        font-weight: 700;
        color: #1f2d3d;
      }
      .summary-change {
        font-size: 12px;
        color: #909399;
      }
    }
  }
}
</style>
