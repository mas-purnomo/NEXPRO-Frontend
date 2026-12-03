<template>
  <div class="nexpro-dashboard">
    <div class="page-header">
      <h1>Dashboard Pengendalian Proyek & Material</h1>
      <p>Ringkasan status proyek dan material operasional NEXPRO</p>
    </div>

    <div v-if="loading" class="loading-state">Memuat data...</div>

    <div v-else-if="error" class="error-state">
      <div class="error-message">{{ error }}</div>
      <el-button type="primary" @click="loadData">Coba Lagi</el-button>
    </div>

    <div v-else>
      <el-alert
        v-if="dashboard"
        title="Validasi satuan diperlukan"
        description="Endpoint backend saat ini menjumlahkan volume beberapa item RAB tanpa pemisahan satuan. Angka agregat ditampilkan untuk pengujian koneksi, bukan sebagai dasar keputusan teknis."
        type="warning"
        :closable="false"
        show-icon
        class="data-warning"
      />

      <el-row :gutter="20" class="metrics-row">
        <el-col v-for="metric in metrics" :key="metric.title" :xs="24" :sm="12" :md="8">
          <el-card class="metric-card">
            <div class="metric-value">{{ metric.value }}</div>
            <div class="metric-title">{{ metric.title }}</div>
            <div class="metric-change">{{ metric.change }}</div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="16">
          <el-card v-if="projects.length > 0">
            <template #header>
              <div class="card-header">
                <span>Proyek Aktif</span>
                <el-button type="primary" size="small" @click="viewDetail('project')"> Lihat Semua </el-button>
              </div>
            </template>

            <el-table :data="projects" style="width: 100%">
              <el-table-column prop="kode" label="Kode Proyek" width="120" />
              <el-table-column prop="nama" label="Nama Proyek" />
              <el-table-column prop="lokasi" label="Lokasi" />
              <el-table-column prop="status" label="Status">
                <template #default="scope">
                  <el-tag :type="statusType(scope.row.status)">
                    {{ scope.row.status }}
                  </el-tag>
                </template>
              </el-table-column>
            </el-table>
          </el-card>

          <div v-else class="empty-state">Belum ada data proyek.</div>
        </el-col>

        <el-col :span="8">
          <el-card v-if="materials.length > 0">
            <template #header>
              <div class="card-header">
                <span>Katalog Material</span>
              </div>
            </template>

            <el-table :data="materials.slice(0, 5)" style="width: 100%">
              <el-table-column prop="nama" label="Material" />
              <el-table-column prop="satuan" label="Satuan" width="100" />
            </el-table>
          </el-card>

          <div v-else class="empty-state">Belum ada data material.</div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { NexproAPI, type Project, type MasterMaterial, type DashboardData } from '@/api/nexpro'

const loading = ref(false)
const error = ref<string | null>(null)

const projects = ref<Project[]>([])
const materials = ref<MasterMaterial[]>([])
const dashboard = ref<DashboardData | null>(null)

const formatNumber = (value?: number | null) => {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return '—'
  }

  return new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 2,
  }).format(value)
}

const metrics = computed(() => {
  const data = dashboard.value

  return [
    {
      title: 'Volume Kontrak',
      value: formatNumber(data?.volume_kontrak),
      change: 'Data dari API Dashboard',
    },
    {
      title: 'Material Diterima',
      value: formatNumber(data?.material_diterima),
      change: 'Data dari API Dashboard',
    },
    {
      title: 'Opname Lapangan',
      value: formatNumber(data?.opname_lapangan),
      change: 'Data dari API Dashboard',
    },
    {
      title: 'Rasio Opname / Material',
      value: data?.ratio_material_percent == null ? '—' : `${formatNumber(data.ratio_material_percent)}%`,
      change: 'Hasil perhitungan backend',
    },
    {
      title: 'Progres terhadap Kontrak',
      value: data?.progress_percent == null ? '—' : `${formatNumber(data.progress_percent)}%`,
      change: 'Hasil perhitungan backend',
    },
  ]
})

const loadData = async () => {
  loading.value = true
  error.value = null

  try {
    const [projectResult, materialResult] = await Promise.all([
      NexproAPI.getProjects({ active_only: true }),
      NexproAPI.getMaterials({ active_only: true }),
    ])

    projects.value = projectResult || []
    materials.value = materialResult || []

    if (projects.value.length > 0) {
      dashboard.value = await NexproAPI.getDashboard({
        project_id: projects.value[0].id,
      })
    } else {
      dashboard.value = null
    }
  } catch (e: unknown) {
    dashboard.value = null
    error.value = e instanceof Error ? e.message : 'Gagal memuat data dashboard'
  } finally {
    loading.value = false
  }
}

const statusType = (status: string) => {
  if (status === 'Aktif') {
    return 'success'
  }
  return 'info'
}

const viewDetail = (type: string) => {
  if (type === 'project') {
    ElMessage.info('Fitur detail proyek belum tersedia.')
  }
}

onMounted(loadData)
</script>

<style scoped lang="scss">
.nexpro-dashboard {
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
.data-warning {
  margin-bottom: 20px;
}
.metrics-row {
  margin-bottom: 20px;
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
.metric-card {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 110px;
  padding: 0 16px;
  background: linear-gradient(135deg, #f0f7ff 0%, #e8f4fd 100%);
  border: 1px solid #d9eafd;
}
.metric-value {
  margin-bottom: 4px;
  font-size: 28px;
  font-weight: 800;
  color: #409eff;
}
.metric-title {
  margin-bottom: 4px;
  font-size: 13px;
  color: #606266;
}
.metric-change {
  font-size: 11px;
  color: #909399;
}
</style>
