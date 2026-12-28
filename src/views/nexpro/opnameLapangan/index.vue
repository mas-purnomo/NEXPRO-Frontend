<template>
  <div class="nexpro-opname-lapangan">
    <div class="page-header">
      <h1>Opname Pekerjaan</h1>
      <p>Pengukuran hasil pekerjaan konstruksi di lokasi proyek NEXPRO</p>
      <el-button type="primary" @click="mulaiOpname"> Mulai Opname </el-button>
    </div>

    <div v-if="loading" class="loading-state">Memuat data...</div>

    <div v-else-if="error" class="error-state">
      <div class="error-message">{{ error }}</div>
      <el-button type="primary" @click="loadData">Coba Lagi</el-button>
    </div>

    <el-card v-else class="history-card">
      <template #header>
        <strong>Riwayat Opname</strong>
      </template>

      <div class="filter-toolbar">
        <el-date-picker
          v-model="selectedDateRange"
          type="daterange"
          range-separator="-"
          start-placeholder="Mulai"
          end-placeholder="Akhir"
          format="DD/MM/YYYY"
          value-format="YYYY-MM-DD"
          size="small"
          clearable
          class="date-range-picker"
        />
        <div class="filter-actions">
          <el-button size="small" type="primary" @click="applyDateFilter">Filter</el-button>
          <el-button size="small" plain @click="resetDateFilter">Reset</el-button>
          <el-button size="small" type="success" plain :disabled="!filteredOpnameList.length" @click="printPDF"
            >PDF</el-button
          >
        </div>
      </div>

      <el-table
        v-if="filteredOpnameList.length"
        :data="filteredOpnameList"
        class="opname-table"
        style="width: 100%"
        stripe
        border
      >
        <el-table-column :label="isMobile ? 'Tanggal' : 'Tanggal Opname'" :min-width="isMobile ? 76 : 145">
          <template #default="scope">{{ formatDateWIB(scope.row.created_at) }}</template>
        </el-table-column>
        <el-table-column v-if="!isMobile" prop="project_nama" label="Proyek" min-width="150" />
        <el-table-column v-if="!isMobile" prop="jenis_pekerjaan" label="Jenis Pekerjaan" min-width="150" />
        <el-table-column
          :prop="isMobile ? 'jenis_pekerjaan' : 'uraian_pekerjaan'"
          :label="isMobile ? 'Pekerjaan' : 'Uraian Pekerjaan'"
          :min-width="isMobile ? 105 : 170"
        />
        <el-table-column v-if="!isMobile" prop="jenis_material" label="Jenis Material" min-width="150" />
        <el-table-column
          :label="isMobile ? 'Opname' : 'Opname Pekerjaan'"
          :min-width="isMobile ? 74 : 135"
          align="right"
        >
          <template #default="scope"
            >{{ Number(scope.row.opname_pekerjaan).toLocaleString('id-ID')
            }}<span v-if="isMobile"> {{ scope.row.satuan }}</span></template
          >
        </el-table-column>
        <el-table-column v-if="!isMobile" prop="satuan" label="Satuan" width="84" />
        <el-table-column v-if="!isMobile" prop="referensi" label="Ref. Transaksi" min-width="140" />
        <el-table-column v-if="!isMobile" prop="pemasok" label="Pemasok" min-width="140" />
        <el-table-column v-if="!isMobile" prop="penerima" label="Penerima" min-width="125" />
        <el-table-column :label="isMobile ? 'Peta' : 'Lokasi GPS'" :width="isMobile ? 52 : 104" align="center">
          <template #default="scope">
            <el-link
              type="primary"
              :href="mapsUrl(scope.row.latitude, scope.row.longitude)"
              target="_blank"
              :underline="false"
              >{{ isMobile ? 'Maps' : 'Lihat Peta' }}</el-link
            >
          </template>
        </el-table-column>
      </el-table>

      <div v-else class="empty-state">
        {{ opnameList.length ? 'Tidak ada data pada rentang tanggal ini.' : 'Belum ada data opname lapangan.' }}
      </div>
    </el-card>
    <el-dialog
      v-model="printPreviewVisible"
      title="Pratinjau Laporan Opname Pekerjaan"
      width="min(1120px, calc(100vw - 24px))"
      top="4vh"
      destroy-on-close
      class="print-preview-dialog"
    >
      <div class="print-preview-scroll">
        <div class="print-preview-sheet">
          <h2>LAPORAN OPNAME PEKERJAAN</h2>
          <h3>{{ userStore.userInfo?.nama_perusahaan || 'NEXPRO' }}</h3>
          <p class="preview-meta"><strong>Periode:</strong> {{ printPeriod }}</p>
          <table class="print-table">
            <thead>
              <tr>
                <th style="width: 34px">No.</th>
                <th style="width: 86px">Tanggal Opname</th>
                <th>Proyek</th>
                <th>Jenis Pekerjaan</th>
                <th>Uraian Pekerjaan</th>
                <th>Jenis Material</th>
                <th style="width: 72px">Opname</th>
                <th style="width: 50px">Satuan</th>
                <th>Ref. Transaksi</th>
                <th>Pemasok</th>
                <th>Penerima</th>
                <th style="width: 58px">Lokasi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, index) in filteredOpnameList" :key="row.id">
                <td style="text-align: center">{{ index + 1 }}</td>
                <td>{{ formatDateWIB(row.created_at) }}</td>
                <td>{{ row.project_nama || '-' }}</td>
                <td>{{ row.jenis_pekerjaan || '-' }}</td>
                <td>{{ row.uraian_pekerjaan || '-' }}</td>
                <td>{{ row.jenis_material || '-' }}</td>
                <td style="text-align: right">{{ Number(row.opname_pekerjaan).toLocaleString('id-ID') }}</td>
                <td style="text-align: center">{{ row.satuan || '-' }}</td>
                <td>{{ row.referensi || '-' }}</td>
                <td>{{ row.pemasok || '-' }}</td>
                <td>{{ row.penerima || '-' }}</td>
                <td style="text-align: center">
                  <a :href="mapsUrl(row.latitude, row.longitude)" target="_blank" rel="noopener noreferrer">Peta</a>
                </td>
              </tr>
            </tbody>
          </table>
          <p class="print-footer">Dicetak: {{ formatDateWIB(new Date().toISOString()) }}</p>
        </div>
      </div>
      <template #footer>
        <el-button @click="printPreviewVisible = false">Tutup</el-button>
        <el-button type="success" @click="executePrint">Cetak / Simpan PDF (A4 Landscape)</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="formVisible"
      title="Form Opname Pekerjaan"
      width="min(650px, calc(100vw - 24px))"
      :close-on-click-modal="false"
      destroy-on-close
      @closed="resetForm"
    >
      <el-form label-position="top">
        <el-form-item label="Proyek" required>
          <el-select
            v-model="selectedProjectId"
            placeholder="Pilih proyek"
            filterable
            style="width: 100%"
            :disabled="saving"
            @change="onProjectChange"
          >
            <el-option
              v-for="project in projects"
              :key="project.id"
              :label="`${project.kode} - ${project.nama}`"
              :value="project.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="Jenis Pekerjaan" required>
          <el-select
            v-model="selectedJenisPekerjaan"
            @change="onJenisPekerjaanChange"
            placeholder="Pilih Jenis Pekerjaan"
            filterable
            clearable
            style="width: 100%"
            :disabled="saving || !selectedProjectId"
          >
            <el-option v-for="item in pekerjaanOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </el-form-item>

        <el-form-item label="Uraian Pekerjaan" required>
          <el-input :model-value="selectedUraianPekerjaan" readonly />
        </el-form-item>

        <el-form-item label="Jenis Material" required>
          <el-select
            v-model="selectedTransactionId"
            placeholder="Pilih transaksi Material Diterima"
            filterable
            clearable
            style="width: 100%"
            :disabled="!selectedProjectId || loadingTransactions || saving"
            :loading="loadingTransactions"
            @change="onTransactionChange"
          >
            <el-option
              v-for="item in filteredTransaksiList"
              :key="item.material_transaction_id"
              :label="item.jenis_material"
              :value="item.material_transaction_id"
            />
          </el-select>
          <div v-if="selectedProjectId && !loadingTransactions && !transaksiList.length" class="field-hint">
            Tidak ada transaksi Material Diterima yang tersedia untuk Opname pada proyek ini.
          </div>
        </el-form-item>

        <el-form-item label="Satuan">
          <el-input :model-value="selectedTransaction?.satuan || ''" readonly />
        </el-form-item>

        <el-form-item label="Ref. Transaksi">
          <el-input :model-value="selectedTransaction?.referensi || ''" readonly />
        </el-form-item>

        <el-form-item label="Opname Pekerjaan" required>
          <el-input-number
            v-model="opnamePekerjaan"
            :min="0.001"
            :precision="3"
            :step="1"
            controls-position="right"
            style="width: 100%"
            :disabled="!selectedTransaction || saving"
            placeholder="Masukkan hasil pengukuran"
          />
        </el-form-item>

        <el-form-item label="Pemasok">
          <el-input :model-value="selectedTransaction?.pemasok || ''" readonly />
        </el-form-item>

        <el-form-item label="Penerima">
          <el-input :model-value="selectedTransaction?.penerima || ''" readonly />
        </el-form-item>

        <el-form-item label="Foto Bukti Opname" required>
          <input
            ref="photoInput"
            type="file"
            accept="image/*"
            capture="environment"
            class="hidden-file-input"
            @change="onPhotoSelected"
          />
          <div class="photo-section">
            <el-button type="primary" plain :disabled="saving" @click="photoInput?.click()">
              <el-icon><Camera /></el-icon>
              Ambil / Pilih Foto
            </el-button>

            <div v-if="photoPreview" class="photo-preview">
              <img :src="photoPreview" alt="Foto bukti Opname" />
              <div class="photo-meta">Foto dipilih: {{ formatDateWIB(photoCapturedAt) }}</div>
              <el-button type="danger" text :disabled="saving" @click="hapusFoto"> Hapus Foto </el-button>
            </div>
            <div v-else class="field-hint">Foto bukti pengukuran wajib diunggah.</div>
          </div>
        </el-form-item>

        <el-form-item label="Keterangan">
          <el-input
            v-model="keterangan"
            type="textarea"
            :rows="3"
            maxlength="1000"
            show-word-limit
            placeholder="Keterangan hasil Opname"
            :disabled="saving"
          />
        </el-form-item>
      </el-form>

      <div class="gps-section">
        <div class="gps-heading">
          <strong>Bukti Lokasi GPS</strong>
          <el-button size="small" :loading="gettingLocation" :disabled="saving" @click="getDeviceLocation">
            Ambil Ulang GPS
          </el-button>
        </div>

        <div v-if="gpsPosition" class="gps-details">
          <div>Latitude: {{ gpsPosition.latitude }}</div>
          <div>Longitude: {{ gpsPosition.longitude }}</div>
          <div>Akurasi: ±{{ gpsPosition.accuracy.toFixed(1) }} meter</div>
          <div>Waktu GPS: {{ formatDateWIB(gpsPosition.capturedAt) }}</div>
          <el-link
            type="primary"
            :href="mapsUrl(gpsPosition.latitude, gpsPosition.longitude)"
            target="_blank"
            :underline="false"
          >
            Buka lokasi di Google Maps
          </el-link>
        </div>
        <div v-else class="gps-warning">Lokasi GPS belum direkam. GPS wajib tersedia sebelum Opname disimpan.</div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button :disabled="saving" @click="formVisible = false"> Batal </el-button>
          <el-button
            type="primary"
            :loading="saving"
            :disabled="!selectedTransaction || !selectedJenisPekerjaan || !photoFile || !gpsPosition"
            @click="simpanOpname"
          >
            Simpan Opname
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Camera } from '@element-plus/icons-vue'
import {
  NexproAPI,
  type Project,
  type OpnameTransactionEligible,
  type OpnameLapangan,
  type OpnameLapanganCreate,
} from '@/api/nexpro'
import { formatDateWIB, isDateInRangeWIB } from '@/utils/date'
import { useUserStore } from '@/stores/modules/user'

const userStore = useUserStore()

const loading = ref(false)
const saving = ref(false)
const loadingTransactions = ref(false)
const gettingLocation = ref(false)
const error = ref<string | null>(null)

const projects = ref<Project[]>([])
const pekerjaanOptions = ref<string[]>([])
const selectedJenisPekerjaan = ref('')
const selectedProjectId = ref<number | undefined>()
const transaksiList = ref<OpnameTransactionEligible[]>([])
const selectedTransactionId = ref<number | undefined>()
const opnameList = ref<OpnameLapangan[]>([])
const selectedDateRange = ref<string[]>([])
const dateRange = ref({ start: '', end: '' })

const formVisible = ref(false)
const opnamePekerjaan = ref<number | undefined>()
const keterangan = ref('')

const photoInput = ref<HTMLInputElement | null>(null)
const photoFile = ref<File | null>(null)
const photoPreview = ref('')
const photoCapturedAt = ref('')

const gpsPosition = ref<{
  latitude: number
  longitude: number
  accuracy: number
  capturedAt: string
} | null>(null)

const selectedTransaction = computed(() =>
  transaksiList.value.find(item => item.material_transaction_id === selectedTransactionId.value)
)

const selectedUraianPekerjaan = computed(
  () =>
    transaksiList.value.find(item => item.jenis_pekerjaan?.trim() === selectedJenisPekerjaan.value)?.uraian_pekerjaan ||
    ''
)

const filteredTransaksiList = computed(() =>
  transaksiList.value.filter(item => item.jenis_pekerjaan?.trim() === selectedJenisPekerjaan.value)
)

const mapsUrl = (latitude: number, longitude: number) => `https://www.google.com/maps?q=${latitude},${longitude}`

const filteredOpnameList = computed(() =>
  opnameList.value.filter(item => isDateInRangeWIB(item.created_at, dateRange.value.start, dateRange.value.end))
)

const printPeriod = computed(() =>
  dateRange.value.start && dateRange.value.end ? `${dateRange.value.start} s/d ${dateRange.value.end}` : 'Semua tanggal'
)

const applyDateFilter = () => {
  const [startDate, endDate] = selectedDateRange.value

  if (!startDate && !endDate) {
    dateRange.value = { start: '', end: '' }
    return
  }

  if (!startDate || !endDate) {
    ElMessage.warning('Pilih tanggal awal dan akhir.')
    return
  }

  if (startDate > endDate) {
    ElMessage.warning('Tanggal akhir tidak boleh mendahului tanggal awal.')
    return
  }

  dateRange.value = { start: startDate, end: endDate }
}

const resetDateFilter = () => {
  selectedDateRange.value = []
  dateRange.value = { start: '', end: '' }
}

const isMobile = ref(false)
let mobileMediaQuery: MediaQueryList | null = null
const updateIsMobile = (event?: MediaQueryListEvent) => {
  isMobile.value = event ? event.matches : (mobileMediaQuery?.matches ?? window.innerWidth <= 640)
}
const printPreviewVisible = ref(false)
const escapeHtml = (value: unknown) =>
  String(value ?? '-')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
const printPDF = () => {
  if (!filteredOpnameList.value.length) {
    ElMessage.warning('Tidak ada data Opname untuk dicetak.')
    return
  }
  printPreviewVisible.value = true
}
const executePrint = () => {
  if (!filteredOpnameList.value.length) {
    ElMessage.warning('Tidak ada data Opname untuk dicetak.')
    return
  }
  const rowsHtml = filteredOpnameList.value
    .map(
      (row, index) => `
    <tr>
      <td style="text-align:center;">${index + 1}</td>
      <td>${escapeHtml(formatDateWIB(row.created_at))}</td>
      <td>${escapeHtml(row.project_nama || '-')}</td>
      <td>${escapeHtml(row.jenis_pekerjaan || '-')}</td>
      <td>${escapeHtml(row.uraian_pekerjaan || '-')}</td>
      <td>${escapeHtml(row.jenis_material || '-')}</td>
      <td style="text-align:right;">${escapeHtml(Number(row.opname_pekerjaan).toLocaleString('id-ID'))}</td>
      <td style="text-align:center;">${escapeHtml(row.satuan || '-')}</td>
      <td>${escapeHtml(row.referensi || '-')}</td>
      <td>${escapeHtml(row.pemasok || '-')}</td>
      <td>${escapeHtml(row.penerima || '-')}</td>
      <td style="text-align:center;"><a href="${escapeHtml(mapsUrl(row.latitude, row.longitude))}" target="_blank">Lihat Peta</a></td>
    </tr>`
    )
    .join('')
  const docHtml = `<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8" /><title>Laporan Opname Pekerjaan</title><style>
    @page { size: A4 landscape; margin: 10mm; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: Arial, sans-serif; font-size: 9px; color: #000; background: #fff; }
    h2, h3, .meta { margin: 3px 0; text-align: center; }
    h2 { font-size: 14px; } h3 { font-size: 11px; margin-bottom: 6px; }
    table { width: 100%; margin-top: 12px; border-collapse: collapse; table-layout: fixed; }
    th, td { padding: 5px 4px; border: 1px solid #333; vertical-align: top; text-align: left; overflow-wrap: break-word; }
    th { background: #e9eef5; font-weight: bold; text-align: center; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    a { color: #1d4ed8; text-decoration: underline; }
    .footer { margin-top: 12px; text-align: right; font-size: 9px; }
  </style></head><body>
    <h2>LAPORAN OPNAME PEKERJAAN</h2>
    <h3>${escapeHtml(userStore.userInfo?.nama_perusahaan || 'NEXPRO')}</h3>
    <p class="meta"><strong>Periode:</strong> ${escapeHtml(printPeriod.value)}</p>
    <table><thead><tr>
      <th style="width:4%;">No.</th><th style="width:9%;">Tanggal Opname</th><th style="width:10%;">Proyek</th>
      <th style="width:10%;">Jenis Pekerjaan</th><th style="width:12%;">Uraian Pekerjaan</th><th style="width:10%;">Jenis Material</th>
      <th style="width:7%;">Opname</th><th style="width:5%;">Satuan</th><th style="width:9%;">Ref. Transaksi</th>
      <th style="width:9%;">Pemasok</th><th style="width:8%;">Penerima</th><th style="width:7%;">Lokasi</th>
    </tr></thead><tbody>${rowsHtml}</tbody></table>
    <p class="footer">Dicetak: ${escapeHtml(formatDateWIB(new Date().toISOString()))}</p>
  </body></html>`
  const iframe = document.createElement('iframe')
  iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;'
  document.body.appendChild(iframe)
  const doc = iframe.contentWindow?.document
  if (!doc) {
    iframe.remove()
    ElMessage.error('Gagal membuka pratinjau cetak.')
    return
  }
  doc.open()
  doc.write(docHtml)
  doc.close()
  setTimeout(() => {
    iframe.contentWindow?.focus()
    const prevTitle = document.title
    document.title = 'Laporan Opname Pekerjaan'
    const restoreTitle = () => {
      document.title = prevTitle
      window.removeEventListener('afterprint', restoreTitle)
    }
    window.addEventListener('afterprint', restoreTitle)
    iframe.contentWindow?.print()
    setTimeout(restoreTitle, 1500)
    setTimeout(() => iframe.remove(), 1000)
  }, 250)
}
const loadHistory = async () => {
  const results = await Promise.all(
    projects.value.map(project => NexproAPI.getOpnameLapangan({ project_id: project.id }))
  )

  opnameList.value = results.flat().sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
}

const loadData = async () => {
  loading.value = true
  error.value = null

  try {
    const result = await NexproAPI.getProjects({ active_only: true })
    projects.value = result || []
    await loadHistory()
  } catch (e: any) {
    error.value = e?.message || 'Gagal memuat data Opname.'
  } finally {
    loading.value = false
  }
}

const mulaiOpname = () => {
  resetForm()
  formVisible.value = true
}

const onProjectChange = async () => {
  selectedJenisPekerjaan.value = ''
  selectedTransactionId.value = undefined
  transaksiList.value = []
  pekerjaanOptions.value = []
  opnamePekerjaan.value = undefined

  if (!selectedProjectId.value) {
    return
  }

  loadingTransactions.value = true
  try {
    const result = await NexproAPI.getOpnameTransactionsEligible({
      project_id: selectedProjectId.value,
    })
    transaksiList.value = result || []
    pekerjaanOptions.value = [
      ...new Set(
        transaksiList.value.map(item => item.jenis_pekerjaan?.trim()).filter((item): item is string => Boolean(item))
      ),
    ]

    if (!transaksiList.value.length) {
      ElMessage.warning('Tidak ada transaksi Material Diterima yang belum memiliki Opname.')
    }
  } catch (e: any) {
    ElMessage.error(e?.message || 'Gagal memuat transaksi Material Diterima.')
  } finally {
    loadingTransactions.value = false
  }
}

const onJenisPekerjaanChange = () => {
  selectedTransactionId.value = undefined
  opnamePekerjaan.value = undefined
}
const onTransactionChange = () => {
  opnamePekerjaan.value = undefined
}

const getDeviceLocation = (): Promise<boolean> => {
  if (!navigator.geolocation) {
    ElMessage.error('Perangkat atau browser tidak mendukung GPS.')
    return Promise.resolve(false)
  }

  gettingLocation.value = true

  return new Promise(resolve => {
    navigator.geolocation.getCurrentPosition(
      position => {
        const latitude = position.coords.latitude
        const longitude = position.coords.longitude
        const accuracy = position.coords.accuracy

        if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || !Number.isFinite(accuracy) || accuracy <= 0) {
          ElMessage.error('Data GPS yang diterima tidak valid.')
          gettingLocation.value = false
          resolve(false)
          return
        }

        gpsPosition.value = {
          latitude,
          longitude,
          accuracy,
          capturedAt: new Date().toISOString(),
        }

        gettingLocation.value = false
        resolve(true)
      },
      err => {
        const message =
          err.code === 1
            ? 'Izin lokasi ditolak. Aktifkan izin lokasi pada browser.'
            : err.code === 2
              ? 'Lokasi perangkat tidak tersedia.'
              : 'Pengambilan GPS melewati batas waktu.'

        ElMessage.error(message)
        gettingLocation.value = false
        resolve(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0,
      }
    )
  })
}

const onPhotoSelected = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]

  if (!file) {
    return
  }

  if (!file.type.startsWith('image/')) {
    ElMessage.warning('File bukti harus berupa gambar.')
    input.value = ''
    return
  }

  if (photoPreview.value) {
    URL.revokeObjectURL(photoPreview.value)
  }

  photoFile.value = file
  photoPreview.value = URL.createObjectURL(file)
  photoCapturedAt.value = new Date().toISOString()
  gpsPosition.value = null

  await getDeviceLocation()
}

const hapusFoto = () => {
  if (photoPreview.value) {
    URL.revokeObjectURL(photoPreview.value)
  }
  photoFile.value = null
  photoPreview.value = ''
  photoCapturedAt.value = ''
  gpsPosition.value = null
  if (photoInput.value) {
    photoInput.value.value = ''
  }
}

const resetForm = () => {
  selectedJenisPekerjaan.value = ''
  selectedProjectId.value = undefined
  selectedTransactionId.value = undefined
  transaksiList.value = []
  pekerjaanOptions.value = []
  opnamePekerjaan.value = undefined
  keterangan.value = ''
  hapusFoto()
}

const tutupForm = () => {
  if (saving.value) {
    return
  }
  formVisible.value = false
}

const simpanOpname = async () => {
  const transaction = selectedTransaction.value
  const projectId = selectedProjectId.value
  const gps = gpsPosition.value

  if (!projectId) {
    ElMessage.warning('Proyek wajib dipilih.')
    return
  }

  if (!transaction) {
    ElMessage.warning('Pilih transaksi Material Diterima terlebih dahulu.')
    return
  }

  if (!Number.isFinite(opnamePekerjaan.value) || (opnamePekerjaan.value ?? 0) <= 0) {
    ElMessage.warning('Opname Pekerjaan harus lebih besar dari nol.')
    return
  }

  if (!photoFile.value || !photoCapturedAt.value) {
    ElMessage.warning('Foto bukti Opname wajib tersedia.')
    return
  }

  if (!gps) {
    ElMessage.warning('Data GPS wajib direkam sebelum menyimpan Opname.')
    return
  }

  saving.value = true

  try {
    const photoData = new FormData()
    photoData.append('file', photoFile.value)
    photoData.append('lokasi', `${gps.latitude}, ${gps.longitude} (akurasi ±${gps.accuracy.toFixed(1)} m)`)
    photoData.append('keterangan', keterangan.value.trim())

    const uploadedPhoto = await NexproAPI.uploadPhoto(photoData)

    if (!uploadedPhoto?.photo_path) {
      throw new Error('Unggahan foto tidak menghasilkan path penyimpanan.')
    }

    const payload: OpnameLapanganCreate = {
      project_id: projectId,
      jenis_pekerjaan: selectedJenisPekerjaan.value,
      material_transaction_id: transaction.material_transaction_id,
      opname_pekerjaan: opnamePekerjaan.value!,
      foto_bukti_opname: uploadedPhoto.photo_path,
      latitude: gps.latitude,
      longitude: gps.longitude,
      location_accuracy_m: gps.accuracy,
      photo_captured_at: photoCapturedAt.value,
      location_captured_at: gps.capturedAt,
      keterangan: keterangan.value.trim() || undefined,
    }

    await NexproAPI.createOpnameLapangan(payload)

    ElMessage.success('Opname Lapangan berhasil disimpan.')
    formVisible.value = false

    await Promise.all([loadHistory(), onProjectChangeAfterSave(projectId)])
  } catch (e: any) {
    ElMessage.error(e?.message || 'Gagal menyimpan Opname Lapangan.')
  } finally {
    saving.value = false
  }
}

const onProjectChangeAfterSave = async (projectId: number) => {
  const result = await NexproAPI.getOpnameTransactionsEligible({
    project_id: projectId,
  })

  if (selectedProjectId.value === projectId) {
    transaksiList.value = result || []
    pekerjaanOptions.value = [
      ...new Set(
        transaksiList.value.map(item => item.jenis_pekerjaan?.trim()).filter((item): item is string => Boolean(item))
      ),
    ]
    selectedTransactionId.value = undefined
  }
}

onMounted(() => {
  mobileMediaQuery = window.matchMedia('(max-width: 640px)')
  updateIsMobile()
  mobileMediaQuery.addEventListener('change', updateIsMobile)
  loadData()
})

onBeforeUnmount(() => {
  mobileMediaQuery?.removeEventListener('change', updateIsMobile)
})
</script>

<style scoped lang="scss">
.nexpro-opname-lapangan {
  padding: 20px;
}
.page-header {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 24px;
  h1 {
    width: 100%;
    margin: 0;
    font-size: 24px;
    font-weight: 700;
    color: #ffffff;
  }
  p {
    flex: 1;
    margin: 4px 0 0;
    color: rgb(255 255 255 / 78%);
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
.field-hint {
  margin-top: 6px;
  font-size: 12px;
  line-height: 1.5;
  color: #909399;
}
.hidden-file-input {
  display: none;
}
.photo-section {
  width: 100%;
}
.photo-preview {
  margin-top: 12px;
  img {
    display: block;
    max-width: 100%;
    max-height: 220px;
    object-fit: contain;
    border: 1px solid #dcdfe6;
    border-radius: 6px;
  }
}
.photo-meta {
  margin-top: 6px;
  font-size: 12px;
  color: #606266;
}
.gps-section {
  padding: 14px;
  margin-top: 8px;
  background: #f5f7fa;
  border-radius: 6px;
}
.gps-heading {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}
.gps-details {
  display: grid;
  gap: 6px;
  font-size: 13px;
  color: #606266;
  overflow-wrap: anywhere;
}
.gps-warning {
  font-size: 13px;
  color: #e6a23c;
}
.dialog-footer {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
.filter-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-bottom: 10px;
}
.date-range-picker {
  width: 240px;
}
.filter-actions {
  display: flex;
  gap: 6px;
  align-items: center;
}
.filter-actions .el-button {
  margin-left: 0;
}

@media (width <= 768px) {
  .nexpro-opname-lapangan {
    padding: 12px;
  }
  .page-header {
    gap: 8px;
    margin-bottom: 14px;
    h1 {
      font-size: 18px;
    }
    p {
      font-size: 12px;
    }
  }
  .filter-toolbar {
    flex-direction: column;
    gap: 6px;
    align-items: stretch;
    margin-bottom: 8px;
  }
  .date-range-picker,
  .filter-toolbar :deep(.el-date-editor) {
    width: 100% !important;
    max-width: 100%;
  }
  .filter-actions {
    display: grid;
    grid-template-columns: 1.2fr 1fr 1fr;
    gap: 6px;
    width: 100%;
  }
  .filter-actions .el-button {
    width: 100%;
    padding: 6px 8px;
    margin-left: 0;
  }
  .opname-table :deep(.el-table__cell) {
    padding: 6px 3px;
    font-size: 12px;
  }
  .opname-table :deep(.cell) {
    padding: 0 3px;
    overflow-wrap: break-word;
  }
}
.print-preview-scroll {
  padding: 8px;
  overflow-x: auto;
  background: #f0f2f5;
  border-radius: 6px;
}
.print-preview-sheet {
  min-width: 960px;
  padding: 20px 24px;
  font-family: Arial, sans-serif;
  font-size: 10.5px;
  color: #000000;
  background: #ffffff;
  border: 1px solid #d0d7de;
  box-shadow: 0 2px 8px rgb(0 0 0 / 8%);
}
.print-preview-sheet h2,
.print-preview-sheet h3,
.preview-meta {
  margin: 4px 0;
  text-align: center;
}
.print-table {
  width: 100%;
  margin-top: 14px;
  table-layout: fixed;
  border-collapse: collapse;
}
.print-table th,
.print-table td {
  padding: 6px 5px;
  vertical-align: top;
  text-align: left;
  overflow-wrap: break-word;
  border: 1px solid #333333;
}
.print-table th {
  font-weight: bold;
  text-align: center;
  background: #e9eef5;
}
.print-footer {
  margin-top: 12px;
  text-align: right;
}
</style>
