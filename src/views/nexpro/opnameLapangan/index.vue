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
          range-separator="s/d"
          start-placeholder="Tanggal awal"
          end-placeholder="Tanggal akhir"
          format="DD-MM-YYYY"
          value-format="YYYY-MM-DD"
          clearable
        />
        <el-button type="primary" @click="applyDateFilter"> Terapkan </el-button>
        <el-button @click="resetDateFilter"> Reset </el-button>
        <el-button type="success" @click="printPDF"> Export PDF </el-button>
      </div>

      <el-table v-if="filteredOpnameList.length" :data="filteredOpnameList" style="width: 100%" stripe>
        <el-table-column label="Tanggal Opname" min-width="155">
          <template #default="scope">
            {{ formatDateWIB(scope.row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column prop="project_nama" label="Proyek" min-width="160" />
        <el-table-column prop="jenis_pekerjaan" label="Jenis Pekerjaan" min-width="160" />
        <el-table-column prop="uraian_pekerjaan" label="Uraian Pekerjaan" min-width="180" />
        <el-table-column prop="jenis_material" label="Jenis Material" min-width="160" />
        <el-table-column label="Opname Pekerjaan" min-width="145" align="right">
          <template #default="scope">
            {{ Number(scope.row.opname_pekerjaan).toLocaleString('id-ID') }}
          </template>
        </el-table-column>
        <el-table-column prop="satuan" label="Satuan" width="90" />
        <el-table-column prop="referensi" label="Ref. Transaksi" min-width="145" />
        <el-table-column prop="pemasok" label="Pemasok" min-width="150" />
        <el-table-column prop="penerima" label="Penerima" min-width="130" />
        <el-table-column label="Lokasi GPS" width="110">
          <template #default="scope">
            <el-link
              type="primary"
              :href="mapsUrl(scope.row.latitude, scope.row.longitude)"
              target="_blank"
              :underline="false"
            >
              Lihat Peta
            </el-link>
          </template>
        </el-table-column>
      </el-table>

      <div v-else class="empty-state">
        {{ opnameList.length ? 'Tidak ada data pada rentang tanggal ini.' : 'Belum ada data opname lapangan.' }}
      </div>
    </el-card>
    <section class="print-report">
      <h2>{{ userStore.userInfo?.nama_perusahaan || 'NEXPRO' }}</h2>
      <h3>LAPORAN OPNAME PEKERJAAN</h3>
      <p>Periode: {{ printPeriod }}</p>

      <table>
        <thead>
          <tr>
            <th>Tanggal Opname</th>
            <th>Proyek</th>
            <th>Jenis Pekerjaan</th>
            <th>Uraian Pekerjaan</th>
            <th>Jenis Material</th>
            <th>Opname Pekerjaan</th>
            <th>Satuan</th>
            <th>Ref. Transaksi</th>
            <th>Pemasok</th>
            <th>Penerima</th>
            <th>Lokasi GPS</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in filteredOpnameList" :key="row.id">
            <td>{{ formatDateWIB(row.created_at) }}</td>
            <td>{{ row.project_nama || '-' }}</td>
            <td>{{ row.jenis_pekerjaan }}</td>
            <td>{{ row.uraian_pekerjaan }}</td>
            <td>{{ row.jenis_material }}</td>
            <td class="number-cell">{{ Number(row.opname_pekerjaan).toLocaleString('id-ID') }}</td>
            <td>{{ row.satuan }}</td>
            <td>{{ row.referensi || '-' }}</td>
            <td>{{ row.pemasok || '-' }}</td>
            <td>{{ row.penerima || '-' }}</td>
            <td>
              <a :href="mapsUrl(row.latitude, row.longitude)" target="_blank"> Lihat Peta </a>
            </td>
          </tr>
        </tbody>
      </table>
    </section>

    <el-dialog
      v-model="formVisible"
      title="Form Opname Pekerjaan"
      width="650px"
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
import { computed, onMounted, ref } from 'vue'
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

const printPDF = () => {
  if (!filteredOpnameList.value.length) {
    ElMessage.warning('Tidak ada data Opname untuk dicetak.')
    return
  }

  window.print()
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

onMounted(loadData)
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
    color: #303133;
  }
  p {
    flex: 1;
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

@media (width <= 640px) {
  .nexpro-opname-lapangan {
    padding: 12px;
  }
}
.filter-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  margin-bottom: 16px;
}
.print-report {
  display: none;
}

@page {
  size: A4 landscape;
  margin: 10mm;
}

@media print {
  :global(body *) {
    visibility: hidden !important;
  }
  .print-report,
  .print-report * {
    visibility: visible !important;
  }
  .print-report {
    position: absolute;
    top: 0;
    left: 0;
    display: block !important;
    width: 100%;
    font-size: 9px;
    color: black;
    background: white;
  }
  .print-report h2,
  .print-report h3,
  .print-report p {
    margin: 4px 0;
    text-align: center;
  }
  .print-report table {
    width: 100%;
    table-layout: auto;
    border-collapse: collapse;
  }
  .print-report th,
  .print-report td {
    padding: 5px 4px;
    vertical-align: top;
    text-align: left;
    overflow-wrap: anywhere;
    border: 1px solid #555555;
  }
  .print-report th {
    font-weight: bold;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
    background: #eeeeee !important;
  }
  .print-report .number-cell {
    text-align: right;
  }
  .print-report a {
    color: black;
    text-decoration: underline;
  }
}
</style>
