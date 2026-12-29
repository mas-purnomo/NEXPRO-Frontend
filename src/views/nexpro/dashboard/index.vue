<template>
  <div class="nexpro-dashboard">
    <!-- Konteks evaluasi dan popup filter -->
    <section class="evaluation-section">
      <div class="section-heading context-heading">
        <div>
          <h2>Konteks Evaluasi</h2>
          <p>Parameter aktif pengendalian proyek</p>
        </div>

        <el-button type="primary" color="#173B63" class="filter-button" @click="openFilter">
          <el-icon><Filter /></el-icon>
          Filter
        </el-button>
      </div>

      <div v-if="activeFilters" class="context-table-wrap">
        <table class="context-info-table">
          <tbody>
            <tr>
              <th>Tanggal Evaluasi</th>
              <td>
                <strong>{{ formatDate(activeFilters.evaluation_date) }}</strong>
                <small v-if="activeFilters.evaluation_date_source === 'latest_material_receipt'">
                  (Mengikuti penerimaan material terbaru)
                </small>
              </td>
            </tr>
            <tr>
              <th>Nama Proyek</th>
              <td>
                <strong>{{ selectedProjectName }}</strong>
              </td>
            </tr>
            <tr>
              <th>Jenis Pekerjaan</th>
              <td>
                <strong>{{ selectedPekerjaanName }}</strong>
              </td>
            </tr>
            <tr>
              <th>Jenis Material</th>
              <td>
                <strong>{{ selectedMaterialName }}</strong>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-else class="context-empty">
        Gunakan tombol Filter untuk menentukan tanggal evaluasi, proyek, jenis pekerjaan, dan jenis material.
      </div>
    </section>

    <!-- Popup filter global -->
    <el-dialog
      v-model="filterDialogVisible"
      title="Filter Dashboard"
      width="min(560px, calc(100vw - 24px))"
      :close-on-click-modal="false"
      append-to-body
      class="dashboard-filter-dialog"
    >
      <div class="dialog-description">Tentukan satu konteks evaluasi untuk seluruh halaman Dashboard.</div>

      <el-form label-position="top" class="filter-form">
        <el-form-item label="01. Tanggal Evaluasi">
          <el-date-picker
            v-model="draftFilters.evaluation_date"
            type="date"
            format="DD MMM YYYY"
            value-format="YYYY-MM-DD"
            placeholder="Pilih Tanggal"
            clearable
            class="full-width"
          />
          <div class="field-hint">
            Kosongkan untuk menggunakan tanggal penerimaan material terbaru sesuai proyek, pekerjaan, dan material yang
            dipilih.
          </div>
        </el-form-item>

        <el-form-item label="02. Nama Proyek">
          <el-select
            v-model="draftFilters.project_id"
            placeholder="Pilih proyek"
            filterable
            clearable
            class="full-width"
            @change="onDraftProjectChange"
          >
            <el-option
              v-for="project in projects"
              :key="project.id"
              :label="`${project.kode} - ${project.nama}`"
              :value="project.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="03. Jenis Pekerjaan">
          <el-select
            v-model="draftFilters.pekerjaan_id"
            placeholder="Pilih jenis pekerjaan"
            filterable
            clearable
            class="full-width"
            :disabled="!draftFilters.project_id || rabLoading"
            @change="onDraftPekerjaanChange"
          >
            <el-option
              v-for="item in availablePekerjaan"
              :key="item.id"
              :label="`${item.kode} - ${item.nama}`"
              :value="item.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="04. Jenis Material">
          <el-select
            v-model="draftFilters.material_id"
            placeholder="Pilih satu jenis material"
            filterable
            clearable
            class="full-width"
            :disabled="!draftFilters.pekerjaan_id || rabLoading"
          >
            <el-option
              v-for="item in availableMaterial"
              :key="item.id"
              :label="`${item.kode} - ${item.nama}`"
              :value="item.id"
            />
          </el-select>
          <div class="field-hint">
            Material selalu mengikuti pilihan pengguna. Sistem tidak mengganti pilihan dengan material lain.
          </div>
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="resetDraft">Reset</el-button>
          <el-button @click="filterDialogVisible = false"> Batal </el-button>
          <el-button type="primary" color="#D97732" :loading="loading" @click="applyFilters">
            Terapkan Filter
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- Lima kartu ringkasan kinerja -->
    <section class="kpi-section">
      <div class="section-heading">
        <div>
          <h2>Ringkasan Kinerja</h2>
          <p>Lima indikator utama pengendalian proyek</p>
        </div>
        <span class="section-caption">PROJECT KPI</span>
      </div>

      <div class="kpi-grid">
        <!-- Volume RAB -->
        <article class="metric-card metric-rab">
          <div class="metric-card-heading">
            <span>VOLUME RAB</span>
            <el-icon class="metric-icon"><Document /></el-icon>
          </div>
          <template v-if="summaryRows.length">
            <div v-for="row in summaryRows" :key="`rab-${row.satuan}`" class="metric-value-row">
              <strong>{{ formatNumber(row.volume_rab) }}</strong>
              <span class="metric-unit">{{ row.satuan }}</span>
            </div>
          </template>
          <div v-else class="metric-empty">{{ metricEmptyText }}</div>
          <p>Volume kontrak dari Informasi Pekerjaan</p>
        </article>

        <!-- Material Diterima -->
        <article class="metric-card metric-material">
          <div class="metric-card-heading">
            <span>MATERIAL DITERIMA</span>
            <el-icon class="metric-icon"><Box /></el-icon>
          </div>
          <template v-if="summaryRows.length">
            <div v-for="row in summaryRows" :key="`material-${row.satuan}`" class="metric-value-row">
              <strong>{{ formatNumber(row.material_diterima) }}</strong>
              <span class="metric-unit">{{ row.satuan }}</span>
            </div>
          </template>
          <div v-else class="metric-empty">{{ metricEmptyText }}</div>
          <p>Akumulasi penerimaan material Masuk</p>
        </article>

        <!-- Opname -->
        <article class="metric-card metric-opname">
          <div class="metric-card-heading">
            <span>OPNAME PEKERJAAN</span>
            <el-icon class="metric-icon"><Finished /></el-icon>
          </div>
          <template v-if="summaryRows.length">
            <div v-for="row in summaryRows" :key="`opname-${row.satuan}`" class="metric-value-row">
              <strong>{{ formatNumber(row.opname_lapangan) }}</strong>
              <span class="metric-unit">{{ row.satuan }}</span>
            </div>
          </template>
          <div v-else class="metric-empty">{{ metricEmptyText }}</div>
          <p>Akumulasi hasil opname lapangan</p>
        </article>

        <!-- Deviasi -->
        <article class="metric-card metric-deviation">
          <div class="metric-card-heading">
            <span>PENGHEMATAN MATERIAL</span>
            <el-icon class="metric-icon"><ScaleToOriginal /></el-icon>
          </div>
          <template v-if="summaryRows.length">
            <div
              v-for="row in summaryRows"
              :key="`deviation-${row.satuan}`"
              class="metric-value-row metric-deviation-value"
            >
              <strong>{{
                formatPercent(row.pemanfaatan_material_percent === null ? null : row.pemanfaatan_material_percent - 100)
              }}</strong>
              <el-tag size="small" effect="light" :type="statusTagType(row.pemanfaatan_material_percent)">
                {{ statusLabel(row.pemanfaatan_material_percent) }}
              </el-tag>
            </div>
          </template>
          <div v-else class="metric-empty">{{ metricEmptyText }}</div>
          <p>(Opname - Material Diterima) / Material Diterima</p>
        </article>

        <!-- Progres Pekerjaan: menggunakan pola grafik Papan Indikator -->
        <article class="metric-card metric-progress">
          <div class="metric-card-heading">
            <span>PROGRES PEKERJAAN</span>
            <el-icon class="metric-icon"><TrendCharts /></el-icon>
          </div>

          <div v-if="globalProgressChartData.points.length" class="indicator-chart-wrap">
            <e-charts :option="globalProgressChartOption" />
          </div>
          <div v-else class="metric-empty">Belum ada transaksi penerimaan material untuk filter ini.</div>
          <p class="indicator-chart-note">
            Sumbu X: akumulasi Material Diterima. Sumbu Y: akumulasi Opname Pekerjaan. Volume RAB menjadi acuan
            perhitungan progres.
          </p>
        </article>
      </div>
    </section>

    <!-- Monitoring Pelaksanaan Terbaru: transaksi dan Opname 1:1 -->
    <section class="monitoring-section">
      <div class="section-heading">
        <div>
          <h2>Monitoring Pelaksanaan Terbaru</h2>
          <p>Pemantauan setiap transaksi Material Diterima dan Opname yang terhubung secara individual.</p>
        </div>
        <span class="section-caption">MATERIAL CONTROL</span>
      </div>

      <div v-if="!dashboard" class="monitoring-empty">
        Pilih filter Dashboard untuk menampilkan monitoring pelaksanaan.
      </div>

      <template v-else>
        <div class="monitoring-grid">
          <article class="monitor-panel panel-material">
            <div class="panel-heading">
              <div class="panel-title-group">
                <span class="panel-icon">&#8862;</span>
                <div>
                  <h3>Material Diterima</h3>
                  <p>Data langsung dari modul Material Diterima</p>
                </div>
              </div>
              <span class="panel-date">{{ monitoringDateLabel }}</span>
            </div>

            <div v-if="latestMaterialDisplayRows.length" class="monitor-table-wrap">
              <table class="monitor-table">
                <thead>
                  <tr>
                    <th>Nama Proyek</th>
                    <th>Jenis Pekerjaan</th>
                    <th>Jenis Material</th>
                    <th>Satuan</th>
                    <th>Volume Material</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in latestMaterialDisplayRows" :key="`received-${item.id}`">
                    <td>{{ item.nama_proyek }}</td>
                    <td>{{ item.nama_pekerjaan }}</td>
                    <td>{{ item.nama_material }}</td>
                    <td>{{ item.satuan_tampil }}</td>
                    <td>{{ formatNumber(item.jumlah) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div v-else class="panel-empty">Tidak ada transaksi Material Diterima untuk filter ini.</div>
          </article>

          <article class="monitor-panel panel-opname">
            <div class="panel-heading">
              <div class="panel-title-group">
                <span class="panel-icon">&#10003;</span>
                <div>
                  <h3>Status Monitoring Opname Pekerjaan Terbaru</h3>
                </div>
              </div>
              <span class="panel-date">{{ monitoringDateLabel }}</span>
            </div>

            <div v-if="latestOpnameDisplayRows.length" class="monitor-table-wrap">
              <table class="monitor-table">
                <thead>
                  <tr>
                    <th>Nama Proyek</th>
                    <th>Jenis Pekerjaan</th>
                    <th>Jenis Material</th>
                    <th>Satuan</th>
                    <th>Volume Material</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in latestOpnameDisplayRows" :key="`opname-${row.receipt.id}`">
                    <td>{{ row.opname?.project_nama || row.receipt.nama_proyek }}</td>
                    <td>
                      {{ row.opname?.jenis_pekerjaan || row.receipt.nama_pekerjaan }}
                      <el-tag v-if="!row.opname" size="small" type="warning" effect="light"> Belum Opname </el-tag>
                    </td>
                    <td>{{ row.opname?.jenis_material || row.receipt.nama_material }}</td>
                    <td>{{ row.opname?.satuan || row.receipt.satuan_tampil }}</td>
                    <td>{{ row.opname ? formatNumber(row.opname.opname_pekerjaan) : '-' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div v-else class="panel-empty">Tidak ada transaksi penerimaan untuk ditampilkan.</div>
          </article>
        </div>

        <article v-if="monitoringModulesLoaded && activeFilters" class="indicator-board">
          <div class="indicator-heading">
            <div class="panel-title-group">
              <span class="indicator-symbol">&#8599;</span>
              <div>
                <h3>Papan Indikator Pengendalian Material</h3>
                <p>Perbandingan akumulasi Material Diterima dan realisasi Opname lapangan.</p>
              </div>
            </div>
          </div>

          <div v-if="indicatorChartData.points.length" class="indicator-chart-wrap">
            <e-charts :option="indicatorChartOption" />
          </div>
          <div v-else class="panel-empty">Belum ada transaksi penerimaan material untuk kombinasi filter ini.</div>
          <p class="indicator-chart-note">
            Garis putus-putus menunjukkan periode menunggu Opname setelah realisasi aktual tercatat.
          </p>
        </article>
      </template>
    </section>

    <div v-if="loading" class="loading-overlay">
      <span class="loading-dot" />
      Memuat data Dashboard...
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { ECOption } from '@/components/ECharts/config'
import ECharts from '@/components/ECharts/index.vue'
import { ElMessage } from 'element-plus'
import { Box, Document, Finished, Filter, ScaleToOriginal, TrendCharts } from '@element-plus/icons-vue'
import {
  NexproAPI,
  type DashboardData,
  type DashboardSummary,
  type MaterialTransaction,
  type OpnameLapangan,
  type Project,
  type RABItem,
  type MasterPekerjaan,
  type MasterMaterial,
} from '@/api/nexpro'
import { useUserStore } from '@/stores/modules/user'

interface DashboardFilterDraft {
  evaluation_date?: string
  project_id?: number
  pekerjaan_id?: number
  material_id?: number
}

const projects = ref<Project[]>([])
const userStore = useUserStore()
const pekerjaanList = ref<MasterPekerjaan[]>([])
const materialList = ref<MasterMaterial[]>([])
const rabItems = ref<RABItem[]>([])
const moduleMaterialRows = ref<MaterialTransaction[]>([])
const moduleOpnameRows = ref<OpnameLapangan[]>([])
const monitoringModulesLoaded = ref(false)
const dashboard = ref<DashboardData | null>(null)
const activeFilters = ref<DashboardData['filters'] | null>(null)

const draftFilters = ref<DashboardFilterDraft>({})
const filterDialogVisible = ref(false)

const loading = ref(false)
const rabLoading = ref(false)

const summaryRows = computed<DashboardSummary[]>(() => dashboard.value?.summary ?? [])

const monitoringData = computed(() => dashboard.value?.monitoring ?? null)

const monitoringSummaryRows = computed(() => monitoringData.value?.summary ?? [])

const monitoringItemRows = computed(() => monitoringData.value?.items ?? [])

// Sumber langsung dari modul Material Diterima, mengikuti filter aktif.
const latestMaterialReceiptRows = computed(() => {
  const filters = activeFilters.value
  if (!filters?.project_id || filters.pekerjaan_id == null || filters.material_id == null) {
    return []
  }

  const filtered = moduleMaterialRows.value.filter(
    item =>
      item.jenis === 'Masuk' &&
      Number(item.project_id) === Number(filters.project_id) &&
      Number((item as any).rab_pekerjaan_id_snapshot) === Number(filters.pekerjaan_id) &&
      Number((item as any).rab_material_id_snapshot) === Number(filters.material_id)
  )

  const latestDate = filtered.reduce((latest, item) => {
    const date = String(item.tanggal || '').slice(0, 10)
    return date > latest ? date : latest
  }, '')

  return filtered.filter(item => String(item.tanggal || '').slice(0, 10) === latestDate).sort((a, b) => a.id - b.id)
})

const latestMaterialDisplayRows = computed(() =>
  latestMaterialReceiptRows.value.map(item => {
    const snapshot = item as any
    return {
      ...item,
      nama_proyek: snapshot.project_nama || projects.value.find(project => project.id === item.project_id)?.nama || '-',
      nama_pekerjaan:
        pekerjaanList.value.find(pekerjaan => pekerjaan.id === snapshot.rab_pekerjaan_id_snapshot)?.nama || '-',
      nama_material:
        materialList.value.find(material => material.id === snapshot.rab_material_id_snapshot)?.nama ||
        snapshot.material_master_nama ||
        item.material ||
        '-',
      uraian_tampil: snapshot.rab_uraian_snapshot || snapshot.rab_uraian_terkini || '-',
      satuan_tampil: snapshot.rab_satuan_snapshot || snapshot.rab_satuan_terkini || item.satuan || '-',
    }
  })
)

// Isi Opname berasal dari endpoint modul Opname Pekerjaan.
const latestOpnameDisplayRows = computed(() => {
  const opnameByTransaction = new Map(moduleOpnameRows.value.map(item => [Number(item.material_transaction_id), item]))

  return latestMaterialDisplayRows.value.map(receipt => ({
    receipt,
    opname: opnameByTransaction.get(Number(receipt.id)) ?? null,
  }))
})

const indicatorChartData = computed(() => {
  const filters = activeFilters.value
  if (!filters?.project_id || filters.pekerjaan_id == null || filters.material_id == null) {
    return { points: [] as any[], unit: '' }
  }

  const receipts = moduleMaterialRows.value.filter(
    item =>
      item.jenis === 'Masuk' &&
      Number(item.project_id) === Number(filters.project_id) &&
      Number((item as any).rab_pekerjaan_id_snapshot) === Number(filters.pekerjaan_id) &&
      Number((item as any).rab_material_id_snapshot) === Number(filters.material_id)
  )

  const opnameByTransaction = new Map(moduleOpnameRows.value.map(item => [Number(item.material_transaction_id), item]))

  const points = receipts
    .map(receipt => {
      const opname = opnameByTransaction.get(Number(receipt.id))
      const received = Number(receipt.jumlah) || 0

      if (!opname || received <= 0) {
        return null
      }

      const opnameValue = Number(opname.opname_pekerjaan) || 0
      const ratio = (opnameValue / received) * 100

      return {
        transactionId: receipt.id,
        tanggal: String(receipt.tanggal || ''),
        received,
        opname: opnameValue,
        savings: opnameValue - received,
        ratio,
        status: statusLabel(ratio),
        statusType: statusTagType(ratio),
      }
    })
    .filter((point): point is NonNullable<typeof point> => point !== null)
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal) || Number(a.transactionId) - Number(b.transactionId))

  return {
    points,
    unit: receipts[0]?.satuan || '-',
  }
})

const indicatorChartOption = computed<ECOption>(() => {
  const { points, unit } = indicatorChartData.value

  if (!points.length) {
    return {
      xAxis: { type: 'value' },
      yAxis: { type: 'value' },
      series: [],
    }
  }

  const maxValue = Math.max(...points.map(point => Math.max(point.received, point.opname)), 1)
  const axisMax = Math.ceil(maxValue * 1.1)
  const xs = points.map(point => point.received)
  const ys = points.map(point => point.opname)
  const originDenominator = xs.reduce((sum, value) => sum + value * value, 0)
  const originSlope =
    originDenominator > 0 ? xs.reduce((sum, value, index) => sum + value * ys[index], 0) / originDenominator : 0

  const statusColors: Record<string, string> = {
    success: '#35C995',
    warning: '#F2B84B',
    danger: '#F16D78',
    info: '#91A4BA',
  }

  const series: any[] = [
    {
      name: 'Realisasi Opname',
      type: 'scatter',
      data: points.map((point, index) => ({
        value: [point.received, point.opname],
        itemStyle: {
          color: statusColors[statusTagType(point.ratio)],
          borderColor: '#FFFFFF',
          borderWidth: 1.5,
        },
        label:
          index === points.length - 1
            ? {
                show: true,
                formatter: point.status,
                position: 'right',
                distance: 8,
                color: '#FFFFFF',
                backgroundColor: statusColors[statusTagType(point.ratio)],
                padding: [4, 7],
                borderRadius: 4,
                fontSize: 10,
                fontWeight: 'bold',
              }
            : { show: false },
      })),
      smooth: false,
      showSymbol: true,
      symbol: 'circle',
      symbolSize: 12,
      z: 4,
      tooltip: {
        show: true,
        trigger: 'item',
        formatter: (params: any) => {
          const point = points[Number(params?.dataIndex)]
          if (!point) {
            return ''
          }

          return [
            `Tanggal: ${point.tanggal}`,
            `Material Diterima: ${formatNumber(point.received)} ${unit}`,
            `Opname Pekerjaan: ${formatNumber(point.opname)} ${unit}`,
            `Selisih Material: ${formatNumber(point.savings)} ${unit}`,
            `Penghematan Material: ${formatNumber(point.received > 0 ? (point.savings / point.received) * 100 : 0)}%`,
            `Realisasi: ${formatNumber(point.ratio)}%`,
            `Status: ${point.status}`,
          ].join('<br/>')
        },
      },
    },
    {
      name: 'Rencana 1:1',
      type: 'line',
      data: [
        [0, 0],
        [axisMax, axisMax],
      ],
      symbol: 'none',
      lineStyle: { color: '#91A4BA', width: 1.5, type: 'dashed' },
      silent: false,
      z: 1,
    },
  ]

  if (points.length >= 1) {
    series.push({
      name: 'Tren Realisasi',
      type: 'line',
      data: [
        [0, 0],
        [axisMax, Math.max(0, originSlope * axisMax)],
      ],
      symbol: 'none',
      lineStyle: {
        color: '#38BDF8',
        width: 2.5,
        type: 'solid',
        opacity: 1,
        shadowBlur: 6,
        shadowColor: '#38BDF8',
      },
      silent: true,
      tooltip: { show: false },
      z: 10,
    })
  }

  return {
    animationDuration: 650,
    grid: { left: 76, right: 76, top: 76, bottom: 76, containLabel: false },
    legend: {
      top: 8,
      left: 12,
      data: ['Realisasi Opname', 'Rencana 1:1', 'Tren Realisasi'],
      textStyle: { color: '#E5EDF7', fontSize: 11 },
    },
    tooltip: {
      trigger: 'item',
      backgroundColor: '#07172B',
      borderColor: '#315477',
      textStyle: { color: '#FFFFFF', fontSize: 11 },
      formatter: (params: any) => {
        if (params?.seriesName === 'Rencana 1:1') {
          return 'Normal'
        }
        if (params?.seriesName !== 'Realisasi Opname') {
          return ''
        }
        const point = points[Number(params.dataIndex)]
        if (!point) {
          return ''
        }

        return [
          `Tanggal: ${point.tanggal}`,
          `Material Diterima: ${formatNumber(point.received)} ${unit}`,
          `Opname Pekerjaan: ${formatNumber(point.opname)} ${unit}`,
          `Selisih Material: ${formatNumber(point.savings)} ${unit}`,
          `Penghematan Material: ${formatNumber(point.received > 0 ? ((point.opname - point.received) / point.received) * 100 : 0)}%`,
          `Realisasi: ${formatNumber(point.ratio)}%`,
          `Status: ${point.status}`,
        ].join('<br/>')
      },
    },
    xAxis: {
      type: 'value',
      min: 0,
      max: axisMax,
      name: `Material Diterima (${unit})`,
      nameLocation: 'middle',
      nameGap: 38,
      nameTextStyle: { color: '#C5D2E2', fontSize: 11 },
      axisLine: { show: true, lineStyle: { color: 'rgba(214,225,238,0.5)' } },
      axisTick: { show: true, lineStyle: { color: '#91A4BA' } },
      axisLabel: { show: true, color: '#C5D2E2', fontSize: 10 },
      splitLine: { show: true, lineStyle: { color: 'rgba(214,225,238,0.10)', type: 'dashed' } },
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: axisMax,
      name: `Opname Pekerjaan (${unit})`,
      nameLocation: 'middle',
      nameGap: 55,
      nameTextStyle: { color: '#C5D2E2', fontSize: 11 },
      axisLine: { show: true, lineStyle: { color: 'rgba(214,225,238,0.5)' } },
      axisTick: { show: true, lineStyle: { color: '#91A4BA' } },
      axisLabel: { show: true, color: '#C5D2E2', fontSize: 10 },
      splitLine: { show: true, lineStyle: { color: 'rgba(214,225,238,0.10)', type: 'dashed' } },
    },
    series,
  } as ECOption
})

const globalProgressChartData = computed(() => {
  const filters = activeFilters.value

  if (!filters?.project_id || filters.pekerjaan_id == null || filters.material_id == null) {
    return { points: [] as any[], unit: '-', volumeRab: 0 }
  }

  const dateKey = (value: unknown, fallback = ''): string => {
    const raw = value == null || value === '' ? fallback : String(value)
    return raw ? raw.slice(0, 10) : ''
  }

  const evaluationDate = dateKey(filters.evaluation_date)

  const receipts = moduleMaterialRows.value
    .filter(item => {
      const receiptDate = dateKey(item.tanggal)

      return (
        item.jenis === 'Masuk' &&
        Number(item.project_id) === Number(filters.project_id) &&
        Number((item as any).rab_pekerjaan_id_snapshot) === Number(filters.pekerjaan_id) &&
        Number((item as any).rab_material_id_snapshot) === Number(filters.material_id) &&
        (!evaluationDate || !receiptDate || receiptDate <= evaluationDate)
      )
    })
    .sort((a, b) => dateKey(a.tanggal).localeCompare(dateKey(b.tanggal)) || Number(a.id) - Number(b.id))

  const unit = String(receipts.find(item => item.satuan)?.satuan ?? summaryRows.value[0]?.satuan ?? '-')

  const matchingSummaryRows = summaryRows.value.filter(row => String(row.satuan) === unit)
  const rabRows = matchingSummaryRows.length ? matchingSummaryRows : summaryRows.value.slice(0, 1)

  const volumeRab = rabRows.reduce((total, row) => total + (Number(row.volume_rab) || 0), 0)

  const receiptById = new Map<number, MaterialTransaction>()
  const opnameByTransaction = new Map<number, number>()

  for (const receipt of receipts) {
    receiptById.set(Number(receipt.id), receipt)
  }

  // Seluruh Opname dijumlahkan ke transaksi penerimaan asalnya.
  for (const opname of moduleOpnameRows.value) {
    const transactionId = Number(opname.material_transaction_id)
    const receipt = receiptById.get(transactionId)

    if (!receipt) {
      continue
    }

    const receiptDate = dateKey(receipt.tanggal)
    const opnameDate = dateKey(
      (opname as any).tanggal_opname ?? (opname as any).tanggal ?? (opname as any).created_at,
      receiptDate
    )

    if (evaluationDate && opnameDate && opnameDate > evaluationDate) {
      continue
    }

    opnameByTransaction.set(
      transactionId,
      (opnameByTransaction.get(transactionId) || 0) + (Number(opname.opname_pekerjaan) || 0)
    )
  }

  let cumulativeReceived = 0
  let cumulativeOpname = 0

  // Satu titik untuk setiap transaksi, berdasarkan urutan penerimaan.
  const points = receipts.map(receipt => {
    const transactionId = Number(receipt.id)

    cumulativeReceived += Number(receipt.jumlah) || 0
    cumulativeOpname += opnameByTransaction.get(transactionId) || 0

    const ratio = cumulativeReceived > 0 ? (cumulativeOpname / cumulativeReceived) * 100 : 0

    const progress = volumeRab > 0 ? (cumulativeOpname / volumeRab) * 100 : null

    return {
      tanggal: dateKey(receipt.tanggal) || 'Tanpa tanggal',
      transactionId,
      received: cumulativeReceived,
      opname: cumulativeOpname,
      progress,
      ratio,
      deviation: ratio - 100,
    }
  })

  return { points, unit, volumeRab }
})

const globalProgressChartOption = computed<ECOption>(() => {
  const { points, unit, volumeRab } = globalProgressChartData.value

  if (!points.length) {
    return {
      xAxis: { type: 'value' },
      yAxis: { type: 'value' },
      series: [],
    }
  }

  const maxValue = Math.max(...points.map(point => Math.max(point.received, point.opname)), 1)
  const axisMax = Math.ceil(maxValue * 1.1)
  const xs = points.map(point => point.received)
  const ys = points.map(point => point.opname)

  const originDenominator = xs.reduce((sum, value) => sum + value * value, 0)
  const originSlope =
    originDenominator > 0 ? xs.reduce((sum, value, index) => sum + value * ys[index], 0) / originDenominator : 0

  const statusColors: Record<string, string> = {
    success: '#35C995',
    warning: '#F2B84B',
    danger: '#F16D78',
    info: '#91A4BA',
  }

  const series: any[] = [
    {
      name: 'Realisasi Opname',
      type: 'scatter',
      data: points.map((point, index) => ({
        value: [point.received, point.opname],
        itemStyle: {
          color: statusColors[statusTagType(point.ratio)],
          borderColor: '#FFFFFF',
          borderWidth: 1.5,
        },
        label:
          index === points.length - 1
            ? {
                show: true,
                formatter: statusLabel(point.ratio),
                position: 'right',
                distance: 8,
                color: '#FFFFFF',
                backgroundColor: statusColors[statusTagType(point.ratio)],
                padding: [4, 7],
                borderRadius: 4,
                fontSize: 10,
                fontWeight: 'bold',
              }
            : { show: false },
      })),
      smooth: false,
      showSymbol: true,
      symbol: 'circle',
      symbolSize: 12,
      z: 4,
    },
    {
      name: 'Rencana 1:1',
      type: 'line',
      data: [
        [0, 0],
        [axisMax, axisMax],
      ],
      symbol: 'none',
      lineStyle: { color: '#91A4BA', width: 1.5, type: 'dashed' },
      silent: false,
      z: 1,
    },
    {
      name: 'Tren Realisasi',
      type: 'line',
      data: [
        [0, 0],
        [axisMax, Math.max(0, originSlope * axisMax)],
      ],
      symbol: 'none',
      lineStyle: {
        color: '#38BDF8',
        width: 2.5,
        type: 'solid',
        opacity: 1,
        shadowBlur: 6,
        shadowColor: '#38BDF8',
      },
      silent: true,
      tooltip: { show: false },
      z: 10,
    },
  ]

  return {
    animationDuration: 650,
    grid: { left: 76, right: 76, top: 76, bottom: 76, containLabel: false },

    legend: {
      top: 8,
      left: 12,
      data: ['Realisasi Opname', 'Rencana 1:1', 'Tren Realisasi'],
      textStyle: { color: '#E5EDF7', fontSize: 11 },
    },

    tooltip: {
      trigger: 'item',
      backgroundColor: '#07172B',
      borderColor: '#315477',
      textStyle: { color: '#FFFFFF', fontSize: 11 },
      formatter: (params: any) => {
        const item = Array.isArray(params) ? params[0] : params
        if (!item) {
          return ''
        }
        if (item.seriesName === 'Rencana 1:1') {
          return 'Normal'
        }
        if (item.seriesName !== 'Realisasi Opname') {
          return ''
        }

        const point = points[Number(item.dataIndex)]
        if (!point) {
          return ''
        }

        return [
          `Tanggal Transaksi: ${point.tanggal}`,
          `ID Transaksi: ${point.transactionId}`,
          `Material Diterima Akumulatif: ${formatNumber(point.received)} ${unit}`,
          `Opname Pekerjaan Akumulatif: ${formatNumber(point.opname)} ${unit}`,
          `Volume RAB: ${formatNumber(volumeRab)} ${unit}`,
          `Progres Pekerjaan: ${formatPercent(point.progress)}`,
        ].join('<br/>')
      },
    },

    xAxis: {
      type: 'value',
      min: 0,
      max: axisMax,
      name: `Material Diterima (${unit})`,
      nameLocation: 'middle',
      nameGap: 48,
      nameTextStyle: { color: '#C5D2E2', fontSize: 11 },
      axisLine: { lineStyle: { color: 'rgba(214,225,238,0.5)' } },
      axisLabel: { color: '#C5D2E2', fontSize: 10 },
      splitLine: {
        show: true,
        lineStyle: { color: 'rgba(214,225,238,0.10)', type: 'dashed' },
      },
    },

    yAxis: {
      type: 'value',
      min: 0,
      max: axisMax,
      name: `Opname Pekerjaan (${unit})`,
      nameLocation: 'middle',
      nameGap: 55,
      nameTextStyle: { color: '#C5D2E2', fontSize: 11 },
      axisLine: { show: true, lineStyle: { color: 'rgba(214,225,238,0.5)' } },
      axisLabel: { color: '#C5D2E2', fontSize: 10 },
      splitLine: {
        show: true,
        lineStyle: { color: 'rgba(214,225,238,0.10)', type: 'dashed' },
      },
    },

    series,
  } as ECOption
})
const metricEmptyText = computed(() => {
  if (!dashboard.value) {
    return 'Tentukan filter terlebih dahulu'
  }
  return 'Tidak ada data'
})

const availablePekerjaan = computed(() => {
  const ids = new Set(
    rabItems.value.map(item => item.pekerjaan_id).filter((id): id is number => typeof id === 'number')
  )

  return pekerjaanList.value.filter(item => ids.has(item.id))
})

const availableMaterial = computed(() => {
  if (draftFilters.value.pekerjaan_id === undefined) {
    return []
  }

  const ids = new Set(
    rabItems.value
      .filter(item => item.pekerjaan_id === draftFilters.value.pekerjaan_id)
      .map(item => item.material_id)
      .filter((id): id is number => typeof id === 'number')
  )

  return materialList.value.filter(item => ids.has(item.id))
})

const selectedProjectName = computed(() => {
  const project = projects.value.find(item => item.id === activeFilters.value?.project_id)
  return project ? `${project.kode} - ${project.nama}` : 'Tidak dipilih'
})

const selectedPekerjaanName = computed(() => {
  return pekerjaanList.value.find(item => item.id === activeFilters.value?.pekerjaan_id)?.nama || 'Tidak dipilih'
})

const selectedMaterialName = computed(() => {
  return materialList.value.find(item => item.id === activeFilters.value?.material_id)?.nama || 'Tidak dipilih'
})

const formatNumber = (value?: number | null) => {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return '?'
  }

  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(value))
}

const formatSignedNumber = (value?: number | null) => {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return '?'
  }

  const number = Number(value)
  const prefix = number > 0 ? '+' : ''
  return `${prefix}${formatNumber(number)}`
}

const formatPercent = (value?: number | null) => {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return '-'
  }

  return `${formatNumber(value)}%`
}

const formatDate = (value?: string | null) => {
  if (!value) {
    return 'Belum ditentukan'
  }

  const parsed = new Date(`${value.slice(0, 10)}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed)
}

const monitoringDateLabel = computed(() => {
  const value = monitoringData.value?.monitoring_date
  return value ? `Tanggal penerimaan terbaru: ${formatDate(value)}` : 'Belum ada penerimaan yang sesuai filter'
})

const monitoringStatusTagType = (status?: string): 'success' | 'warning' | 'danger' | 'info' => {
  switch (status) {
    case 'Aman':
      return 'success'
    case 'Waspada':
    case 'Dalam Proses Pemasangan':
      return 'warning'
    case 'Emergency':
    case 'Emergency Bersyarat':
      return 'danger'
    default:
      return 'info'
  }
}
const statusLabel = (value?: number | null) => {
  if (value === null || value === undefined) {
    return 'Belum Ada Material Diterima'
  }
  if (value < 100) {
    return 'Emergency'
  }
  if (value <= 102) {
    return 'Waspada'
  }
  if (value <= 108) {
    return 'Aman'
  }
  if (value <= 110) {
    return 'Waspada'
  }
  return 'Emergency Bersyarat'
}

const statusTagType = (value?: number | null): 'success' | 'warning' | 'danger' | 'info' => {
  if (value === null || value === undefined) {
    return 'info'
  }
  if (value < 100 || value > 110) {
    return 'danger'
  }
  if (value <= 102 || value > 108) {
    return 'warning'
  }
  return 'success'
}

const gaugeCircumference = 2 * Math.PI * 46

const progressGaugeMax = (value?: number | null) => {
  if (value === null || value === undefined || !Number.isFinite(Number(value)) || Number(value) <= 0) {
    return 120
  }

  return Math.max(120, Math.ceil(Number(value) / 20) * 20)
}

const progressGaugeOffset = (value?: number | null) => {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return gaugeCircumference
  }

  const max = progressGaugeMax(value)
  const ratio = Math.max(0, Math.min(Number(value), max)) / max

  return gaugeCircumference * (1 - ratio)
}

const progressGaugeTargetRotation = (value?: number | null) => {
  return (100 / progressGaugeMax(value)) * 360
}

const progressGaugeColor = (value?: number | null) => {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return '#64748B'
  }

  const progress = Number(value)

  if (progress < 100) {
    return '#D64D4D'
  }
  if (progress <= 102) {
    return '#E7A23B'
  }
  if (progress <= 108) {
    return '#27B49A'
  }
  if (progress <= 110) {
    return '#E7A23B'
  }
  return '#A8323F'
}

const loadMasterData = async () => {
  try {
    const [projectResult, pekerjaanResult, materialResult] = await Promise.all([
      NexproAPI.getProjects({ active_only: true }),
      NexproAPI.getPekerjaan({ active_only: true }),
      NexproAPI.getMaterials({ active_only: true }),
    ])

    projects.value = projectResult || []
    pekerjaanList.value = pekerjaanResult || []
    materialList.value = materialResult || []

    if (userStore.userInfo.isDemo && projects.value.length) {
      const demoProject = projects.value.find(project => project.kode === 'P.01') || projects.value[0]
      draftFilters.value = {
        evaluation_date: getLocalToday(),
        project_id: demoProject.id,
      }
      await loadRABItems(demoProject.id)
      const demoRab = rabItems.value.find(item => item.pekerjaan_id && item.material_id)
      if (demoRab) {
        draftFilters.value = {
          evaluation_date: getLocalToday(),
          project_id: demoProject.id,
          pekerjaan_id: demoRab.pekerjaan_id,
          material_id: demoRab.material_id,
        }
        await applyFilters()
      }
    }
  } catch (error: any) {
    ElMessage.error(error?.message || 'Gagal memuat pilihan filter Dashboard.')
  }
}

const loadRABItems = async (projectId: number) => {
  rabLoading.value = true
  try {
    const result = await NexproAPI.getRABItems({ project_id: projectId })
    rabItems.value = result || []
  } catch (error: any) {
    rabItems.value = []
    ElMessage.error(error?.message || 'Gagal memuat kategori RAB proyek.')
  } finally {
    rabLoading.value = false
  }
}

const getLocalToday = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const openFilter = async () => {
  draftFilters.value = activeFilters.value
    ? {
        evaluation_date: activeFilters.value.evaluation_date || getLocalToday(),
        project_id: activeFilters.value.project_id ?? undefined,
        pekerjaan_id: activeFilters.value.pekerjaan_id ?? undefined,
        material_id: activeFilters.value.material_id ?? undefined,
      }
    : {}

  filterDialogVisible.value = true

  if (draftFilters.value.project_id) {
    await loadRABItems(draftFilters.value.project_id)
  } else {
    rabItems.value = []
  }
}

const onDraftProjectChange = async (projectId?: number) => {
  draftFilters.value.pekerjaan_id = undefined
  draftFilters.value.material_id = undefined
  rabItems.value = []

  if (projectId === undefined || projectId === null) {
    return
  }
  await loadRABItems(projectId)
}

const onDraftPekerjaanChange = () => {
  draftFilters.value.material_id = undefined
}

const resetDraft = () => {
  draftFilters.value = {
    evaluation_date: getLocalToday(),
  }
  rabItems.value = []
}

const loadMonitoringModuleData = async (projectId: number) => {
  const [materialRows, opnameRows] = await Promise.all([
    NexproAPI.getMaterialTransactions({ project_id: projectId, jenis: 'Masuk' }),
    NexproAPI.getOpnameLapangan({ project_id: projectId }),
  ])

  moduleMaterialRows.value = materialRows || []
  moduleOpnameRows.value = opnameRows || []
}

const applyFilters = async () => {
  const filters = draftFilters.value

  if (!filters.evaluation_date) {
    ElMessage.warning('Pilih Tanggal Evaluasi untuk lima kartu KPI.')
    return
  }

  if (!filters.project_id) {
    ElMessage.warning('Pilih Nama Proyek terlebih dahulu.')
    return
  }

  if (!filters.pekerjaan_id) {
    ElMessage.warning('Pilih Jenis Pekerjaan terlebih dahulu.')
    return
  }

  if (!filters.material_id) {
    ElMessage.warning('Pilih satu Jenis Material terlebih dahulu.')
    return
  }

  loading.value = true

  try {
    const result = await NexproAPI.getDashboard({
      project_id: filters.project_id,
      pekerjaan_id: filters.pekerjaan_id,
      material_id: filters.material_id,
      ...(filters.evaluation_date ? { evaluation_date: filters.evaluation_date } : {}),
    })

    monitoringModulesLoaded.value = false
    activeFilters.value = result.filters

    await loadMonitoringModuleData(filters.project_id)
    monitoringModulesLoaded.value = true

    dashboard.value = result

    // Tanggal efektif dari backend ditampilkan sebagai konteks evaluasi.
    draftFilters.value = {
      evaluation_date: result.filters.evaluation_date,
      project_id: result.filters.project_id ?? filters.project_id,
      pekerjaan_id: result.filters.pekerjaan_id ?? filters.pekerjaan_id,
      material_id: result.filters.material_id ?? filters.material_id,
    }

    filterDialogVisible.value = false
    ElMessage.success('Dashboard berhasil diperbarui.')
  } catch (error: any) {
    ElMessage.error(error?.message || 'Gagal mengambil data Project Control Dashboard.')
  } finally {
    loading.value = false
  }
}

onMounted(loadMasterData)
</script>

<style scoped lang="scss">
.nexpro-dashboard {
  --navy: #0f2b5b;
  --muted: var(--el-text-color-regular, #374151);
  --line: var(--el-border-color-lighter, #e5e7eb);

  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  padding: 20px;
  color: var(--el-text-color-primary, #1f2937);
  background: transparent;
}
.section-heading {
  display: flex;
  gap: 16px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
  h2 {
    margin: 0;
    font-size: 17px;
    font-weight: 700;
    color: var(--el-text-color-primary, #1f2937);
    letter-spacing: -0.25px;
  }
  p {
    margin: 5px 0 0;
    font-size: 12px;
    color: var(--muted);
  }
}
.context-heading {
  margin-bottom: 12px;
}
.filter-button {
  font-weight: 600;
  letter-spacing: 0.1px;
  border: 0;
  border-radius: 8px;
}
.button-symbol {
  margin-right: 7px;
  font-size: 18px;
  line-height: 1;
}
.context-summary {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 12px;
  align-items: center;
  width: 100%;
  min-width: 0;
  padding: 12px 16px;
  background: linear-gradient(135deg, #0f2b5b 0%, #163f7a 100%);
  border: 1px solid rgb(255 255 255 / 12%);
  border-radius: 10px;
}
.context-summary-item {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 5px;
  align-items: baseline;
  min-width: 0;
}
.context-summary-item span {
  font-size: 10px;
  font-weight: 700;
  color: #dbeafe;
  letter-spacing: 0.65px;
}
.context-summary-item strong {
  font-size: 13px;
  font-weight: 650;
  color: #ffffff;
  overflow-wrap: anywhere;
}
.context-summary-item small {
  font-size: 10px;
  line-height: 1.4;
  color: rgb(255 255 255 / 88%);
}
.context-separator {
  font-size: 14px;
  font-weight: 600;
  color: rgb(255 255 255 / 60%);
}
.context-empty,
.monitoring-empty {
  padding: 20px;
  font-size: 12px;
  color: var(--muted);
  text-align: center;
  background: var(--el-bg-color, #ffffff);
  border: 1px dashed var(--el-border-color, #d1d5db);
  border-radius: 9px;
}
.kpi-section,
.monitoring-section {
  margin-top: 22px;
}
.section-caption {
  flex-shrink: 0;
  font-size: 10px;
  font-weight: 700;
  color: var(--muted);
  letter-spacing: 0.8px;
}
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 13px;
}
.metric-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  min-height: 158px;
  padding: 15px 15px 13px;
  background: var(--el-bg-color, #ffffff);
  border: 1px solid var(--line);
  border-radius: 10px;
  box-shadow: 0 2px 6px rgb(15 23 42 / 4%);
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease;
  &:hover {
    box-shadow: 0 6px 16px rgb(15 23 42 / 8%);
    transform: translateY(-2px);
  }
  > p {
    margin: auto 0 0;
    font-size: 11px;
    line-height: 1.45;
    color: var(--muted);
  }
}
.metric-rab {
  --metric-accent: #0f2b5b;
  .metric-icon {
    color: #0f2b5b;
    background: #e8eef7;
  }
}
.metric-material {
  --metric-accent: #16877f;
  .metric-icon {
    color: #0f766e;
    background: #e6f6f4;
  }
}
.metric-opname {
  --metric-accent: #d97732;
  .metric-icon {
    color: #c2410c;
    background: #fef1e6;
  }
}
.metric-deviation {
  --metric-accent: #7865a9;
  .metric-icon {
    color: #6d28d9;
    background: #f1ecfb;
  }
}
.metric-progress {
  --metric-accent: #0f2b5b;

  grid-column: 1 / -1;
  .metric-icon {
    color: #0f2b5b;
    background: #e8eef7;
  }
}
.metric-card::before {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 4px;
  pointer-events: none;
  content: '';
  background: var(--metric-accent);
  border-radius: 10px 0 0 10px;
}
.metric-card-heading {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  > span:first-child {
    font-size: 10.5px;
    font-weight: 700;
    color: var(--muted);
    letter-spacing: 0.4px;
  }
}
.metric-icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 34px;
  height: 34px;
  font-size: 19px;
  border: 0;
  border-radius: 9px;
}
.metric-value-row {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  align-items: baseline;
  strong {
    font-size: 25px;
    font-weight: 750;
    font-variant-numeric: tabular-nums;
    line-height: 1.15;
    color: var(--el-text-color-primary, #1f2937);
    letter-spacing: -0.7px;
    overflow-wrap: anywhere;
  }
}
.metric-unit {
  display: inline-flex;
  align-items: center;
  width: fit-content;
  padding: 2px 8px;
  font-size: 10px;
  font-weight: 700;
  line-height: 1.4;
  color: var(--muted);
  background: var(--el-fill-color-light, #f3f4f6);
  border: 1px solid var(--line);
  border-radius: 20px;
}
.metric-deviation-value {
  row-gap: 7px;
  align-items: center;
}
.metric-empty {
  padding: 8px 0;
  font-size: 12px;
  font-weight: 500;
  color: var(--muted);
}
.progress-gauge-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 13px;
  width: 100%;
}
.progress-gauge-row {
  display: flex;
  gap: 17px;
  align-items: center;
  min-width: 0;
  padding: 13px;
  background: var(--el-fill-color-lighter, #f8fafc);
  border: 1px solid var(--line);
  border-radius: 10px;
}
.progress-gauge-visual {
  flex: 0 0 148px;
  width: 148px;
  height: 148px;
}
.progress-gauge-svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.progress-gauge-track,
.progress-gauge-value {
  fill: none;
  stroke-width: 9;
}
.progress-gauge-track {
  stroke: var(--el-border-color, #dbe2ea);
}
.progress-gauge-value {
  stroke-linecap: round;
  transition:
    stroke-dashoffset 0.55s ease,
    stroke 0.3s ease;
}
.progress-gauge-target {
  fill: #ffffff;
  stroke: #0f2b5b;
  stroke-width: 2;
}
.progress-gauge-number {
  font-size: 15px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  dominant-baseline: middle;
  text-anchor: middle;
  fill: var(--el-text-color-primary, #1f2937);
}
.progress-gauge-label {
  font-size: 7.5px;
  font-weight: 700;
  dominant-baseline: middle;
  letter-spacing: 0.7px;
  text-anchor: middle;
  fill: var(--el-text-color-regular, #374151);
}
.progress-gauge-details {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 11px;
  min-width: 0;
}
.progress-gauge-unit {
  display: flex;
  gap: 9px;
  align-items: center;
}
.progress-detail-caption {
  font-size: 9.5px;
  font-weight: 700;
  color: var(--muted);
  letter-spacing: 0.5px;
}
.progress-detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 11px 16px;
}
.progress-detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  span {
    font-size: 10.5px;
    color: var(--muted);
  }
  strong {
    font-size: 12.5px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--el-text-color-primary, #1f2937);
    overflow-wrap: anywhere;
  }
}
.progress-status-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  > span {
    font-size: 10.5px;
    color: var(--muted);
  }
}
.progress-gauge-note {
  margin: 0;
  font-size: 10px;
  line-height: 1.4;
  color: var(--muted);
}
.monitoring-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}
.monitor-panel {
  min-width: 0;
  overflow: hidden;
  background: var(--el-bg-color, #ffffff);
  border: 1px solid var(--line);
  border-radius: 11px;
}
.panel-heading {
  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: space-between;
  min-height: 74px;
  padding: 14px 16px;
}
.panel-material .panel-heading {
  color: #ffffff;
  background: #0f2b5b;
}
.panel-opname .panel-heading {
  color: #ffffff;
  background: #81421f;
}
.panel-title-group {
  display: flex;
  gap: 10px;
  align-items: center;
  min-width: 0;
  h3 {
    margin: 0;
    font-size: 13px;
    font-weight: 700;
  }
  p {
    margin: 4px 0 0;
    font-size: 10.5px;
    line-height: 1.4;
    opacity: 0.9;
  }
}
.panel-icon,
.indicator-symbol {
  display: grid;
  flex: 0 0 32px;
  place-items: center;
  width: 32px;
  height: 32px;
  font-size: 13px;
  font-weight: 800;
  background: rgb(255 255 255 / 16%);
  border-radius: 9px;
}
.panel-date {
  flex-shrink: 0;
  font-size: 10px;
  opacity: 0.9;
}
.monitor-table-wrap {
  width: 100%;
  padding: 0;
  overflow-x: auto;
}
.monitor-table {
  width: 100%;
  min-width: 520px;
  font-size: 11.5px;
  table-layout: fixed;
  border-spacing: 0;
  border-collapse: collapse;
}
.monitor-table th,
.monitor-table td {
  width: 20%;
  padding: 11px 10px;
  line-height: 1.5;
  vertical-align: middle;
  text-align: left;
  overflow-wrap: anywhere;
  white-space: normal;
  border-bottom: 1px solid var(--line);
}
.monitor-table th {
  font-size: 10.5px;
  font-weight: 700;
  color: var(--el-text-color-primary, #1f2937);
  letter-spacing: 0.2px;
  background: var(--el-fill-color-light, #edf2f8);
}
.monitor-table td {
  color: var(--el-text-color-regular, #374151);
  background: var(--el-bg-color, #ffffff);
}
.monitor-table tbody tr:nth-child(even) td {
  background: var(--el-fill-color-lighter, #f7f9fc);
}
.monitor-table tbody tr:hover td {
  background: var(--el-fill-color, #edf4fb);
}
.monitor-table tbody tr:last-child td {
  border-bottom: 0;
}
.monitor-table .el-tag {
  margin-left: 5px;
  vertical-align: middle;
}
.monitor-list {
  padding: 3px 16px;
}
.monitor-row {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  min-width: 0;
  padding: 12px 0;
  border-bottom: 1px solid var(--line);
  &:last-child {
    border-bottom: 0;
  }
}
.monitor-description {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  strong {
    font-size: 11.5px;
    color: var(--el-text-color-primary, #1f2937);
  }
  span {
    font-size: 11px;
    line-height: 1.4;
    color: var(--muted);
    overflow-wrap: anywhere;
  }
}
.monitor-quantity {
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  gap: 3px;
  align-items: flex-end;
  strong {
    font-size: 15px;
    font-weight: 750;
    color: var(--el-text-color-primary, #1f2937);
  }
  span {
    font-size: 10px;
    color: var(--muted);
  }
}
.panel-empty {
  padding: 30px 16px;
  font-size: 11.5px;
  color: var(--muted);
  text-align: center;
}
.indicator-board {
  padding: 16px;
  margin-top: 14px;
  color: #ffffff;
  background: #0b1f3a;
  border: 1px solid rgb(255 255 255 / 12%);
  border-radius: 11px;
}
.indicator-heading {
  margin-bottom: 14px;
  .panel-title-group h3 {
    font-size: 14px;
    color: #ffffff;
  }
  .panel-title-group p {
    color: rgb(255 255 255 / 92%);
    opacity: 1;
  }
}
.indicator-symbol {
  font-size: 19px;
  color: #f28c28;
  background: rgb(242 140 40 / 17%);
}
.indicator-chart-wrap {
  box-sizing: border-box;
  width: 100%;
  max-width: 620px;
  height: auto;
  min-height: 0;
  aspect-ratio: 1 / 1;
  padding: 0;
  margin: 0 auto;
  background: linear-gradient(145deg, rgb(7 23 43 / 88%), rgb(16 42 76 / 72%));
  border: 1px solid rgb(214 225 238 / 12%);
  border-radius: 12px;
  :deep(.echarts) {
    width: 100%;
    height: 100%;
  }
}
.indicator-chart-note {
  margin: 10px 2px 0;
  font-size: 10.5px;
  line-height: 1.5;
  color: rgb(229 237 247 / 88%);
}
.loading-overlay {
  position: fixed;
  right: 28px;
  bottom: 24px;
  z-index: 10;
  padding: 11px 16px;
  font-size: 12px;
  color: var(--el-text-color-primary, #1f2937);
  background: var(--el-bg-color, #ffffff);
  border: 1px solid var(--line);
  border-radius: 9px;
  box-shadow: 0 5px 22px rgb(20 38 59 / 12%);
}
.loading-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 7px;
  background: #d97732;
  border-radius: 50%;
  animation: pulse 0.9s infinite alternate;
}
.dialog-description {
  margin-bottom: 18px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--muted);
}
.filter-form :deep(.el-form-item) {
  margin-bottom: 17px;
}
.filter-form :deep(.el-form-item__label) {
  padding-bottom: 6px;
  font-size: 12px;
  font-weight: 650;
  color: var(--el-text-color-primary, #1f2937);
}
.full-width {
  width: 100%;
}
.field-hint {
  margin-top: 5px;
  font-size: 10.5px;
  line-height: 1.45;
  color: var(--muted);
}
.dialog-footer {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
:global(.dashboard-filter-dialog) {
  box-sizing: border-box;
}

@keyframes pulse {
  from {
    opacity: 0.35;
  }
  to {
    opacity: 1;
  }
}

@media (width <= 1250px) {
  .kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .context-summary {
    gap: 8px 10px;
  }
}

@media (width <= 850px) {
  .monitoring-grid {
    grid-template-columns: 1fr;
  }
  .kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (width <= 560px) {
  .nexpro-dashboard {
    padding: 12px;
  }
  .context-summary {
    gap: 7px 9px;
    padding: 10px;
  }
  .kpi-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
  .kpi-grid > .metric-card:not(.metric-progress) {
    flex: 1 1 calc(50% - 5px);
    min-width: 148px;
  }
  .kpi-grid > .metric-progress {
    flex: 0 0 100%;
    width: 100%;
  }
  .metric-card {
    min-height: 146px;
    padding: 12px 10px;
  }
  .metric-progress {
    min-height: 0;
  }
  .progress-gauge-row {
    gap: 10px;
    padding: 10px;
  }
  .progress-gauge-visual {
    flex-basis: 116px;
    width: 116px;
    height: 116px;
  }
  .progress-gauge-details {
    gap: 8px;
  }
  .progress-detail-grid {
    grid-template-columns: 1fr;
    gap: 8px;
  }
  .progress-detail-item strong {
    font-size: 11px;
  }
  .metric-value-row strong {
    font-size: 20px;
  }
  .section-heading {
    align-items: flex-start;
  }
  .section-caption {
    display: none;
  }
  .panel-heading {
    flex-direction: column;
    align-items: flex-start;
  }
  .indicator-board {
    padding: 12px;
  }
  .dialog-footer {
    flex-wrap: wrap;
  }
  :global(.dashboard-filter-dialog) {
    display: flex;
    flex-direction: column;
    max-height: calc(100vh - 24px);
    margin: 12px auto;
  }
  :global(.dashboard-filter-dialog .el-dialog__body) {
    min-height: 0;
    overflow-y: auto;
  }
  .loading-overlay {
    right: 12px;
    bottom: 12px;
    box-sizing: border-box;
    max-width: calc(100vw - 24px);
  }
}

/* Bingkai penanda blok & 4 kartu KPI persegi rata tengah */
.evaluation-section,
.kpi-section,
.monitoring-section {
  padding: 16px;
  background: var(--el-bg-color, #ffffff);
  border: 1px solid var(--el-border-color, #cbd5e1);
  border-radius: 6px;
}
.kpi-grid > .metric-card:not(.metric-progress) {
  align-items: center;
  justify-content: center;
  text-align: center;
  border: 1px solid var(--el-border-color, #cbd5e1);
  border-radius: 4px;
  box-shadow: none;
}
.kpi-grid > .metric-card:not(.metric-progress)::before {
  inset: 0 0 auto;
  width: 100%;
  height: 3px;
  border-radius: 4px 4px 0 0;
}
.kpi-grid > .metric-card:not(.metric-progress) .metric-card-heading {
  flex-direction: column;
  gap: 8px;
  align-items: center;
  justify-content: center;
  width: 100%;
}
.kpi-grid > .metric-card:not(.metric-progress) .metric-value-row {
  justify-content: center;
  width: 100%;
}
.kpi-grid > .metric-card:not(.metric-progress) > p {
  margin-top: 2px;
  text-align: center;
}
.metric-progress,
.progress-gauge-row,
.monitor-panel,
.indicator-board {
  border: 1px solid var(--el-border-color, #cbd5e1);
  border-radius: 6px;
}
.context-summary {
  border: 1px solid rgb(255 255 255 / 22%);
  border-radius: 6px;
}

@media (width <= 560px) {
  .evaluation-section,
  .kpi-section,
  .monitoring-section {
    padding: 12px;
  }
}

/* Penyederhanaan mobile: tabel info filter, KPI 2 ukuran font, blok grafik warna header */
.context-table-wrap {
  width: 100%;
  overflow: hidden;
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color);
  border-radius: 6px;
}
.context-info-table {
  width: 100%;
  font-size: 12px;
  border-collapse: collapse;
}
.context-info-table th,
.context-info-table td {
  padding: 9px 12px;
  vertical-align: top;
  text-align: left;
  border-bottom: 1px solid var(--el-border-color-lighter);
}
.context-info-table tr:last-child th,
.context-info-table tr:last-child td {
  border-bottom: 0;
}
.context-info-table th {
  width: 148px;
  font-weight: 600;
  color: var(--el-text-color-regular);
  background: var(--el-fill-color-light);
}
.context-info-table td {
  color: var(--el-text-color-primary);
  overflow-wrap: anywhere;
}
.context-info-table td small {
  display: block;
  margin-top: 2px;
  font-size: 11px;
  font-weight: 400;
  color: var(--el-text-color-regular);
}

/* 4 Kartu KPI ringkas: tepat 2 ukuran font (11px & 20px) */
.kpi-grid > .metric-card:not(.metric-progress) {
  gap: 6px;
  min-height: 110px;
  padding: 12px 10px;
}
.kpi-grid > .metric-card:not(.metric-progress) .metric-card-heading > span:first-child,
.kpi-grid > .metric-card:not(.metric-progress) .metric-unit,
.kpi-grid > .metric-card:not(.metric-progress) > p,
.kpi-grid > .metric-card:not(.metric-progress) .metric-empty {
  font-size: 11px;
  line-height: 1.35;
  color: var(--el-text-color-regular);
}
.kpi-grid > .metric-card:not(.metric-progress) .metric-value-row strong {
  font-size: 20px;
  line-height: 1.2;
  color: var(--el-text-color-primary);
}
.kpi-grid > .metric-card:not(.metric-progress) .metric-icon {
  display: none;
}

/* Blok khusus grafik: warna sama dengan header (#0f2b5b) di Light & Dark Mode */
.indicator-board {
  color: #ffffff;
  background: #0f2b5b !important;
  border: 1px solid rgb(255 255 255 / 14%) !important;
  border-radius: 6px;
}
.indicator-heading .panel-title-group h3,
.indicator-heading .panel-title-group p,
.indicator-chart-note {
  color: #ffffff;
}
.indicator-chart-wrap {
  background: #0f2b5b !important;
  border: 1px solid rgb(255 255 255 / 14%);
}

@media (width <= 560px) {
  .context-info-table th {
    width: 118px;
    padding: 8px 10px;
  }
  .context-info-table td {
    padding: 8px 10px;
  }
  .kpi-grid > .metric-card:not(.metric-progress) {
    min-height: 98px;
    padding: 10px 8px;
  }
}

/* Polish ringkas: tabel filter rapat & KPI 2x2 pasti di ponsel */
.context-info-table {
  font-size: 11.5px;
  line-height: 1.25;
}
.context-info-table th,
.context-info-table td {
  padding: 5px 9px;
}

@media (width <= 560px) {
  .context-info-table th {
    width: 108px;
    padding: 4px 8px;
  }
  .context-info-table td {
    padding: 4px 8px;
  }
  .kpi-grid {
    display: grid !important;
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 8px !important;
  }
  .kpi-grid > .metric-card:not(.metric-progress) {
    width: auto !important;
    min-width: 0 !important;
    min-height: 88px;
    padding: 9px 7px;
  }
  .kpi-grid > .metric-progress {
    grid-column: 1 / -1 !important;
    width: auto !important;
  }
}

/* Monitoring Pelaksanaan Terbaru: header seragam navy & spasi ringkas */
.monitoring-grid {
  gap: 10px;
}
.panel-material .panel-heading,
.panel-opname .panel-heading {
  min-height: 0;
  padding: 9px 12px;
  color: #ffffff;
  background: #0f2b5b !important;
  border-bottom: 1px solid rgb(255 255 255 / 12%);
}
.panel-title-group {
  gap: 8px;
}
.panel-title-group p {
  margin-top: 2px;
}
.panel-icon {
  flex: 0 0 26px;
  width: 26px;
  height: 26px;
  font-size: 11px;
  border-radius: 6px;
}
.monitor-table th,
.monitor-table td {
  padding: 6px 8px;
  font-size: 11px;
  line-height: 1.3;
}
.monitor-list {
  padding: 2px 12px;
}
.monitor-row {
  gap: 8px;
  padding: 7px 0;
}
.panel-empty {
  padding: 16px 12px;
}

@media (width <= 560px) {
  .monitoring-section {
    margin-top: 14px;
  }
  .panel-material .panel-heading,
  .panel-opname .panel-heading {
    padding: 8px 10px;
  }
}

/* Rapatkan ekstra spasi Monitoring Pelaksanaan Terbaru */
.monitoring-section {
  padding: 10px;
  margin-top: 10px;
}
.monitoring-section .section-heading {
  margin-bottom: 8px;
}
.monitoring-grid {
  gap: 8px;
}
.panel-material .panel-heading,
.panel-opname .panel-heading {
  flex-direction: row !important;
  gap: 8px;
  align-items: center !important;
  padding: 6px 10px;
}
.panel-title-group h3 {
  font-size: 12px;
  line-height: 1.2;
}
.panel-title-group p {
  margin-top: 1px;
  font-size: 10px;
  line-height: 1.2;
}
.panel-icon {
  flex: 0 0 24px;
  width: 24px;
  height: 24px;
  font-size: 13px;
}
.monitor-table th,
.monitor-table td {
  padding: 4px 6px;
  font-size: 10.5px;
  line-height: 1.2;
}
.monitor-list {
  padding: 2px 10px;
}
.monitor-row {
  gap: 6px;
  padding: 4px 0;
}
.panel-empty {
  padding: 12px 10px;
}

/* Pastikan label terpilih pada el-select / input di dialog Filter selalu jelas */
:global(.dashboard-filter-dialog) {
  background-color: var(--el-bg-color) !important;
}
:global(.dashboard-filter-dialog .el-dialog__title),
:global(.dashboard-filter-dialog .el-form-item__label) {
  color: var(--el-text-color-primary) !important;
}
:global(.dashboard-filter-dialog .el-select__wrapper),
:global(.dashboard-filter-dialog .el-input__wrapper) {
  background-color: var(--el-bg-color) !important;
  box-shadow: 0 0 0 1px var(--el-border-color) inset !important;
}
:global(.dashboard-filter-dialog .el-select__selected-item),
:global(.dashboard-filter-dialog .el-select__selected-item span),
:global(.dashboard-filter-dialog .el-input__inner),
:global(.dashboard-filter-dialog .el-range-input) {
  color: var(--el-text-color-primary) !important;
  opacity: 1 !important;
}
:global(.dashboard-filter-dialog .el-select__placeholder.is-transparent),
:global(.dashboard-filter-dialog .el-input__inner::placeholder) {
  color: var(--el-text-color-secondary) !important;
  opacity: 0.75 !important;
}
:global(.el-select-dropdown__item) {
  color: var(--el-text-color-primary) !important;
}
:global(.el-select-dropdown__item.is-selected) {
  font-weight: 700;
  color: var(--el-color-primary) !important;
}

/* Tata letak teks rapi & proporsional pada header kedua tabel Monitoring */
.panel-material .panel-heading,
.panel-opname .panel-heading {
  display: flex;
  flex-wrap: nowrap;
  gap: 10px;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  text-align: left;
}
.panel-title-group {
  display: flex;
  flex: 1 1 auto;
  gap: 10px;
  align-items: center;
  min-width: 0;
  text-align: left;
}
.panel-title-group > div {
  flex: 1 1 auto;
  min-width: 0;
  text-align: left;
}
.panel-title-group h3 {
  margin: 0;
  font-size: 13px;
  font-weight: 700;
  line-height: 1.25;
  color: #ffffff;
}
.panel-title-group p {
  margin: 2px 0 0;
  font-size: 10.5px;
  line-height: 1.3;
  color: rgb(255 255 255 / 90%);
  opacity: 1;
}
.panel-date {
  flex-shrink: 0;
  padding: 3px 8px;
  font-size: 10px;
  font-weight: 600;
  line-height: 1.2;
  color: #ffffff;
  white-space: nowrap;
  background: rgb(255 255 255 / 16%);
  border: 1px solid rgb(255 255 255 / 22%);
  border-radius: 999px;
  opacity: 1;
}

@media (width <= 560px) {
  .panel-material .panel-heading,
  .panel-opname .panel-heading {
    flex-direction: column !important;
    gap: 6px;
    align-items: flex-start !important;
    padding: 8px 10px;
  }
  .panel-title-group {
    width: 100%;
  }
  .panel-date {
    margin-left: 34px;
    font-size: 9.5px;
  }
}
</style>
