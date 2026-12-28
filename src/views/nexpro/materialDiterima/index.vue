<template>
  <div class="nexpro-material-diterima">
    <div class="page-header">
      <h1>Material Diterima</h1>
      <p>Pencatatan penerimaan material ke lokasi proyek NEXPRO</p>
    </div>

    <el-card class="main-card">
      <template #header>
        <div class="card-header">
          <div class="project-filter">
            <span>Proyek:</span>
            <el-select
              v-model="selectedProjectId"
              placeholder="Pilih proyek"
              filterable
              clearable
              class="project-select"
              @change="onProjectChange"
            >
              <el-option
                v-for="project in projects"
                :key="project.id"
                :label="`${project.kode} - ${project.nama}`"
                :value="project.id"
              />
            </el-select>
          </div>

          <div class="header-actions">
            <el-button type="primary" :disabled="!selectedProjectId" @click="openForm">
              Terima Material Baru
            </el-button>
          </div>
        </div>
      </template>

      <div v-if="loading" class="state-message">Memuat data penerimaan material...</div>

      <div v-else-if="error" class="state-message error-message">
        {{ error }}
        <el-button link type="primary" @click="loadTransactions"> Coba Lagi </el-button>
      </div>

      <div v-else-if="!selectedProjectId" class="state-message">
        Pilih proyek terlebih dahulu untuk melihat data penerimaan material.
      </div>

      <div v-if="selectedProjectId && !loading && !error" class="filter-toolbar screen-only">
        <el-date-picker
          v-model="selectedDateRange"
          type="daterange"
          range-separator="s.d."
          start-placeholder="Tanggal mulai"
          end-placeholder="Tanggal akhir"
          value-format="YYYY-MM-DD"
          format="DD/MM/YYYY"
          clearable
          class="date-range-picker"
        />
        <el-button type="primary" @click="applyDateFilter"> Terapkan Filter </el-button>
        <el-button @click="resetDateFilter"> Reset </el-button>
        <el-button type="success" :disabled="!filteredTransactions.length" @click="printPDF"> Cetak PDF </el-button>
      </div>
      <el-table
        v-if="selectedProjectId && !loading && !error"
        :data="filteredTransactions"
        stripe
        border
        class="material-table"
        style="width: 100%"
      >
        <el-table-column v-if="!isMobile" type="index" label="No." width="56" />
        <el-table-column :label="isMobile ? 'Tanggal' : 'Tanggal Terima'" :min-width="isMobile ? 74 : 140">
          <template #default="{ row }">
            {{ formatDate(row.tanggal) }}
          </template>
        </el-table-column>
        <el-table-column v-if="!isMobile" prop="material" label="Jenis Pekerjaan" min-width="160" />
        <el-table-column :label="isMobile ? 'Material' : 'Jenis Material'" :min-width="isMobile ? 96 : 150">
          <template #default="{ row }">
            {{ row.material_master_nama || row.material || '-' }}
          </template>
        </el-table-column>
        <el-table-column v-if="isMobile" label="Qty" width="64" align="center">
          <template #default="{ row }"> {{ row.jumlah }} {{ row.satuan }} </template>
        </el-table-column>
        <el-table-column v-if="!isMobile" prop="jumlah" label="Jumlah" width="96" />
        <el-table-column v-if="!isMobile" prop="satuan" label="Satuan" width="82" />
        <el-table-column v-if="!isMobile" prop="supplier" label="Supplier" min-width="130" />
        <el-table-column v-if="!isMobile" prop="penerima" label="Penerima" min-width="130" />
        <el-table-column label="Foto" :width="isMobile ? 54 : 88" align="center">
          <template #default="{ row }">
            <el-image
              v-if="transactionPhotoUrls[row.id]"
              :src="transactionPhotoUrls[row.id]"
              :preview-src-list="[transactionPhotoUrls[row.id]]"
              fit="cover"
              :style="
                isMobile
                  ? 'width: 36px; height: 36px; border-radius: 4px'
                  : 'width: 52px; height: 52px; border-radius: 6px'
              "
            />
            <span v-else>{{ row.foto_surat_jalan ? 'N/A' : '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="Lokasi" :width="isMobile ? 52 : 104" align="center">
          <template #default="{ row }">
            <a
              v-if="row.latitude != null && row.longitude != null"
              :href="`https://www.google.com/maps?q=${row.latitude},${row.longitude}`"
              target="_blank"
              rel="noopener noreferrer"
              >{{ isMobile ? 'Maps' : 'Buka Maps' }}</a
            >
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column v-if="!isMobile" prop="keterangan" label="Keterangan" min-width="150" />
      </el-table>

      <div
        v-if="selectedProjectId && !loading && !error && transaksiList.length && !filteredTransactions.length"
        class="state-message"
      >
        Tidak ada transaksi pada rentang tanggal yang dipilih.
      </div>
      <div v-if="selectedProjectId && !loading && !error && !transaksiList.length" class="state-message">
        Belum ada penerimaan material untuk proyek ini.
      </div>
    </el-card>
    <div class="print-report">
      <h2>LAPORAN MATERIAL DITERIMA</h2>
      <h3>{{ userStore.userInfo?.nama_perusahaan || '-' }}</h3>
      <p><strong>Proyek:</strong> {{ selectedProjectName }}</p>
      <p><strong>Periode:</strong> {{ printPeriod }}</p>

      <table class="print-table">
        <thead>
          <tr>
            <th>No.</th>
            <th>Tanggal Terima</th>
            <th>Jenis Pekerjaan</th>
            <th>Jenis Material</th>
            <th>Jumlah</th>
            <th>Satuan</th>
            <th>Supplier</th>
            <th>Penerima</th>
            <th>Foto</th>
            <th>Lokasi</th>
            <th>Keterangan</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in filteredTransactions" :key="row.id">
            <td>{{ index + 1 }}</td>
            <td>{{ formatDate(row.tanggal) }}</td>
            <td>{{ row.material || '-' }}</td>
            <td>{{ materialList.find(item => item.id === row.material_id)?.nama || row.material || '-' }}</td>
            <td>{{ row.jumlah }}</td>
            <td>{{ row.satuan }}</td>
            <td>{{ row.supplier || '-' }}</td>
            <td>{{ row.penerima || '-' }}</td>
            <td>
              <img v-if="transactionPhotoUrls[row.id]" :src="transactionPhotoUrls[row.id]" class="print-photo" />
              <span v-else>{{ row.foto_surat_jalan ? 'Tidak tersedia' : '-' }}</span>
            </td>
            <td>
              <a
                v-if="row.latitude != null && row.longitude != null"
                :href="`https://www.google.com/maps?q=${row.latitude},${row.longitude}`"
                target="_blank"
                rel="noopener noreferrer"
                >Buka Maps</a
              >
              <span v-else>-</span>
            </td>
            <td>{{ row.keterangan || '-' }}</td>
          </tr>
        </tbody>
      </table>

      <p class="print-footer">Dicetak: {{ formatDate(new Date().toISOString()) }}</p>
    </div>
    <el-dialog
      v-model="formVisible"
      title="Formulir Penerimaan Material"
      width="650px"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form label-position="top">
        <el-form-item label="Proyek">
          <el-input :model-value="selectedProjectName" disabled />
        </el-form-item>

        <el-form-item label="Jenis Pekerjaan" required>
          <el-select
            v-model="selectedPekerjaanId"
            placeholder="Pilih jenis pekerjaan"
            filterable
            style="width: 100%"
            @change="onPekerjaanChange"
          >
            <el-option
              v-for="item in availablePekerjaan"
              :key="item.id"
              :label="`${item.kode} - ${item.nama}`"
              :value="item.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="Uraian Pekerjaan">
          <el-input :model-value="selectedPekerjaanName" placeholder="Terisi otomatis dari jenis pekerjaan" disabled />
        </el-form-item>

        <el-form-item label="Jenis Material" required>
          <el-select
            v-model="selectedMaterialId"
            placeholder="Pilih jenis material"
            filterable
            style="width: 100%"
            :disabled="!selectedPekerjaanId"
            @change="onMaterialChange"
          >
            <el-option v-for="item in availableMaterial" :key="item.id" :label="item.nama" :value="item.id" />
          </el-select>
        </el-form-item>

        <el-form-item label="Satuan">
          <el-input :model-value="selectedRabItem?.satuan || ''" disabled />
        </el-form-item>
        <el-form-item label="Referensi Transaksi">
          <el-input :model-value="selectedReference" placeholder="Otomatis dari RAB" disabled />
        </el-form-item>

        <el-form-item label="Jumlah Diterima" required>
          <el-input-number v-model="form.jumlah" :min="0.000001" :precision="3" :step="1" style="width: 100%" />
        </el-form-item>

        <el-form-item label="Supplier" required>
          <el-input v-model="form.supplier" placeholder="Masukkan nama supplier" />
        </el-form-item>

        <el-form-item label="Penerima">
          <el-input :model-value="penerima" disabled />
        </el-form-item>

        <el-form-item label="Foto Bukti Penerimaan" required>
          <input
            ref="photoInput"
            type="file"
            accept="image/*"
            capture="environment"
            class="photo-input"
            @change="onPhotoSelected"
          />

          <div v-if="photoPreview" class="photo-preview">
            <img :src="photoPreview" alt="Foto bukti penerimaan" />
          </div>

          <div v-if="photoCapturedAt" class="capture-info">
            <div>Waktu foto: {{ formatDate(photoCapturedAt) }}</div>
            <div v-if="gpsPosition">
              GPS: {{ gpsPosition.latitude.toFixed(6) }},
              {{ gpsPosition.longitude.toFixed(6) }}
              (akurasi ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â±{{ Math.round(gpsPosition.accuracy) }} m)
            </div>
            <div v-else class="warning-text">
              GPS belum tersedia. Penerimaan tidak dapat disimpan sebelum GPS berhasil diperoleh.
            </div>
            <el-button
              v-if="!gpsPosition"
              size="small"
              type="warning"
              :disabled="photoLoading"
              @click="retryDeviceLocation"
            >
              {{ photoLoading ? 'Mengambil GPS...' : 'Coba GPS Lagi' }}
            </el-button>
          </div>

          <div v-if="photoLoading" class="capture-info">Mengambil informasi lokasi perangkat...</div>
        </el-form-item>

        <el-form-item label="Keterangan">
          <el-input v-model="form.keterangan" type="textarea" :rows="3" placeholder="Catatan tambahan (opsional)" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="closeForm">Batal</el-button>
        <el-button type="primary" :loading="saving" @click="savePenerimaan"> Simpan Penerimaan </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import {
  NexproAPI,
  type Project,
  type RABItem,
  type MaterialTransaction,
  type MasterPekerjaan,
  type MasterMaterial,
} from '@/api/nexpro'
import { useUserStore } from '@/stores/modules/user'
import { formatDateWIB, isDateInRangeWIB } from '@/utils/date'
const userStore = useUserStore()

const loading = ref(false)
const saving = ref(false)
const photoLoading = ref(false)
const error = ref<string | null>(null)

const projects = ref<Project[]>([])
const rabItems = ref<RABItem[]>([])
const pekerjaanList = ref<MasterPekerjaan[]>([])
const materialList = ref<MasterMaterial[]>([])
const selectedPekerjaanId = ref<number | undefined>()
const selectedMaterialId = ref<number | undefined>()

const availablePekerjaan = computed(() => {
  const ids = new Set(
    rabItems.value.map(item => item.pekerjaan_id).filter((id): id is number => typeof id === 'number')
  )

  return pekerjaanList.value.filter(item => ids.has(item.id))
})
const selectedPekerjaanName = computed(
  () => pekerjaanList.value.find(item => item.id === selectedPekerjaanId.value)?.nama || ''
)

const availableMaterial = computed(() => {
  if (selectedPekerjaanId.value === undefined) {
    return []
  }

  const ids = new Set(
    rabItems.value
      .filter(item => item.pekerjaan_id === selectedPekerjaanId.value)
      .map(item => item.material_id)
      .filter((id): id is number => typeof id === 'number')
  )

  return materialList.value.filter(item => ids.has(item.id))
})

const filteredRabItems = computed(() =>
  rabItems.value.filter(
    item => item.pekerjaan_id === selectedPekerjaanId.value && item.material_id === selectedMaterialId.value
  )
)
const transaksiList = ref<MaterialTransaction[]>([])
const selectedDateRange = ref<[string, string] | null>(null)
const dateRange = ref<[string, string] | null>(null)

const filteredTransactions = computed(() => {
  if (!dateRange.value) {
    return transaksiList.value
  }

  const [startDate, endDate] = dateRange.value

  return transaksiList.value.filter(item => isDateInRangeWIB(item.tanggal, startDate, endDate))
})

const applyDateFilter = () => {
  if (!selectedDateRange.value) {
    dateRange.value = null
    return
  }

  const [startDate, endDate] = selectedDateRange.value

  if (!startDate || !endDate || endDate < startDate) {
    ElMessage.warning('Tanggal akhir tidak boleh lebih awal dari tanggal awal.')
    return
  }

  dateRange.value = [startDate, endDate]
}

const resetDateFilter = () => {
  selectedDateRange.value = null
  dateRange.value = null
}

const printPeriod = computed(() =>
  dateRange.value ? `${dateRange.value[0]} s.d. ${dateRange.value[1]}` : 'Semua tanggal'
)

const isMobile = ref(false)
let mobileMediaQuery: MediaQueryList | null = null

const updateIsMobile = (event?: MediaQueryListEvent) => {
  isMobile.value = event ? event.matches : (mobileMediaQuery?.matches ?? window.innerWidth <= 640)
}

onMounted(() => {
  mobileMediaQuery = window.matchMedia('(max-width: 640px)')
  updateIsMobile()
  mobileMediaQuery.addEventListener('change', updateIsMobile)
})

onBeforeUnmount(() => {
  mobileMediaQuery?.removeEventListener('change', updateIsMobile)
})

const printPDF = () => {
  if (!filteredTransactions.value.length) {
    ElMessage.warning('Tidak ada transaksi untuk dicetak.')
    return
  }

  const prevTitle = document.title
  document.title = 'Laporan Material Diterima'

  const restoreTitle = () => {
    document.title = prevTitle
    window.removeEventListener('afterprint', restoreTitle)
  }

  window.addEventListener('afterprint', restoreTitle)
  window.print()
  setTimeout(restoreTitle, 1500)
}

const transactionPhotoUrls = ref<Record<number, string>>({})

const formatJumlah = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0)

const cleanupTransactionPhotos = () => {
  Object.values(transactionPhotoUrls.value).forEach(url => URL.revokeObjectURL(url))
  transactionPhotoUrls.value = {}
}

const loadTransactionPhotos = async (items: MaterialTransaction[]) => {
  cleanupTransactionPhotos()

  await Promise.all(
    items
      .filter(item => item.foto_surat_jalan)
      .map(async item => {
        try {
          const blob = await NexproAPI.getTransactionPhoto(item.id)
          if (blob instanceof Blob && blob.size > 0) {
            transactionPhotoUrls.value[item.id] = URL.createObjectURL(blob)
          }
        } catch {
          // Foto yang gagal dimuat ditampilkan sebagai tidak tersedia.
        }
      })
  )
}

const selectedProjectId = ref<number | undefined>()
const formVisible = ref(false)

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

const form = ref({
  rab_item_id: undefined as number | undefined,
  jumlah: 0,
  supplier: '',
  keterangan: '',
})

const penerima = computed(() => userStore.userInfo?.name || '')
const selectedProject = computed(() => projects.value.find(item => item.id === selectedProjectId.value))
const selectedProjectName = computed(() =>
  selectedProject.value ? `${selectedProject.value.kode} - ${selectedProject.value.nama}` : ''
)
const selectedRabItem = computed(() => rabItems.value.find(item => item.id === form.value.rab_item_id))
const selectedReference = computed(() => {
  const item = selectedRabItem.value
  if (!item) {
    return ''
  }

  const codes = [item.project_kode, item.pekerjaan_kode, item.material_kode]

  if (codes.some(code => !code?.trim())) {
    return ''
  }
  return codes.join('.')
})

const formatDate = (value?: string) => formatDateWIB(value)

const loadMasterData = async () => {
  try {
    const [pekerjaan, materials] = await Promise.all([
      NexproAPI.getPekerjaan(),
      NexproAPI.getMaterials({ active_only: true }),
    ])

    pekerjaanList.value = pekerjaan || []
    materialList.value = materials || []
  } catch (e: any) {
    ElMessage.error(e?.message || 'Gagal memuat master pekerjaan dan material')
  }
}

const loadProjects = async () => {
  try {
    const result = await NexproAPI.getProjects({ active_only: true })
    projects.value = result || []
  } catch (e: any) {
    error.value = e?.message || 'Gagal memuat daftar proyek'
  }
}

const loadTransactions = async () => {
  if (!selectedProjectId.value) {
    transaksiList.value = []
    cleanupTransactionPhotos()
    return
  }

  loading.value = true
  error.value = null

  try {
    const result = await NexproAPI.getMaterialTransactions({
      project_id: selectedProjectId.value,
      jenis: 'Masuk',
    })
    transaksiList.value = result || []
    await loadTransactionPhotos(transaksiList.value)
  } catch (e: any) {
    error.value = e?.message || 'Gagal memuat transaksi penerimaan'
  } finally {
    loading.value = false
  }
}

const onProjectChange = async () => {
  rabItems.value = []
  transaksiList.value = []
  formVisible.value = false

  if (!selectedProjectId.value) {
    return
  }

  try {
    const result = await NexproAPI.getRABItems({
      project_id: selectedProjectId.value,
    })
    rabItems.value = result || []
  } catch (e: any) {
    ElMessage.error(e?.message || 'Gagal memuat data RAB proyek')
  }

  await loadTransactions()
}

const onPekerjaanChange = () => {
  selectedMaterialId.value = undefined
  form.value.rab_item_id = undefined
}

const onMaterialChange = () => {
  const rab = rabItems.value.find(
    item => item.pekerjaan_id === selectedPekerjaanId.value && item.material_id === selectedMaterialId.value
  )

  form.value.rab_item_id = rab?.id
}

const onRabChange = () => {
  // Satuan selalu dibaca dari baris RAB yang dipilih.
}

const openForm = () => {
  if (!selectedProjectId.value) {
    return
  }

  if (!rabItems.value.length) {
    ElMessage.warning('RAB proyek belum tersedia. Penerimaan tidak dapat dicatat.')
    return
  }

  form.value = {
    rab_item_id: undefined,
    jumlah: 0,
    supplier: '',
    keterangan: '',
  }

  photoFile.value = null
  photoCapturedAt.value = ''
  gpsPosition.value = null
  photoPreview.value = ''
  formVisible.value = true
}

const closeForm = () => {
  if (saving.value) {
    return
  }
  formVisible.value = false
  clearPhotoPreview()
}

const clearPhotoPreview = () => {
  if (photoPreview.value) {
    URL.revokeObjectURL(photoPreview.value)
  }
  photoPreview.value = ''
}

const getDeviceLocation = (): Promise<boolean> => {
  return new Promise(resolve => {
    if (!navigator.geolocation) {
      gpsPosition.value = null
      ElMessage.warning('Browser tidak mendukung layanan lokasi.')
      resolve(false)
      return
    }

    navigator.geolocation.getCurrentPosition(
      position => {
        const { latitude, longitude, accuracy } = position.coords

        if (
          !Number.isFinite(latitude) ||
          !Number.isFinite(longitude) ||
          !Number.isFinite(accuracy) ||
          latitude < -90 ||
          latitude > 90 ||
          longitude < -180 ||
          longitude > 180 ||
          accuracy <= 0
        ) {
          gpsPosition.value = null
          ElMessage.warning('Data GPS perangkat tidak valid.')
          resolve(false)
          return
        }

        gpsPosition.value = {
          latitude,
          longitude,
          accuracy,
          capturedAt: new Date().toISOString(),
        }
        ElMessage.success('Lokasi GPS berhasil diperoleh.')
        resolve(true)
      },
      error => {
        gpsPosition.value = null

        const message =
          error.code === 1
            ? 'Izin lokasi ditolak. Aktifkan izin lokasi untuk melanjutkan.'
            : error.code === 2
              ? 'Lokasi perangkat tidak tersedia. Periksa GPS perangkat.'
              : 'Waktu pengambilan GPS habis. Silakan coba lagi.'

        ElMessage.warning(message)
        resolve(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    )
  })
}

const retryDeviceLocation = async () => {
  if (!photoFile.value) {
    ElMessage.warning('Ambil foto terlebih dahulu.')
    return
  }

  photoLoading.value = true
  try {
    await getDeviceLocation()
  } finally {
    photoLoading.value = false
  }
}

const onPhotoSelected = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]

  if (!file) {
    return
  }

  if (!file.type.startsWith('image/')) {
    ElMessage.error('File harus berupa gambar.')
    input.value = ''
    return
  }

  if (file.size > 10 * 1024 * 1024) {
    ElMessage.error('Ukuran foto maksimal 10 MB.')
    input.value = ''
    return
  }

  clearPhotoPreview()
  photoFile.value = file
  photoPreview.value = URL.createObjectURL(file)
  photoCapturedAt.value = new Date().toISOString()
  gpsPosition.value = null

  photoLoading.value = true
  try {
    await getDeviceLocation()
  } finally {
    photoLoading.value = false
  }
}

const savePenerimaan = async () => {
  if (!selectedProjectId.value) {
    ElMessage.warning('Pilih proyek terlebih dahulu.')
    return
  }

  if (
    selectedPekerjaanId.value === undefined ||
    selectedMaterialId.value === undefined ||
    form.value.rab_item_id === undefined ||
    !selectedRabItem.value ||
    selectedRabItem.value.pekerjaan_id !== selectedPekerjaanId.value ||
    selectedRabItem.value.material_id !== selectedMaterialId.value
  ) {
    ElMessage.warning('Pilih jenis pekerjaan dan jenis material yang sesuai dengan RAB proyek.')
    return
  }

  if (!form.value.jumlah || form.value.jumlah <= 0) {
    ElMessage.warning('Jumlah penerimaan harus lebih besar dari nol.')
    return
  }

  if (!form.value.supplier.trim()) {
    ElMessage.warning('Nama supplier wajib diisi.')
    return
  }

  if (!penerima.value.trim()) {
    ElMessage.error('Identitas penerima tidak ditemukan. Silakan login ulang.')
    return
  }

  if (!photoFile.value || !photoCapturedAt.value) {
    ElMessage.warning('Foto bukti penerimaan wajib diambil.')
    return
  }

  if (photoLoading.value) {
    ElMessage.warning('Tunggu proses pengambilan lokasi selesai.')
    return
  }

  if (!gpsPosition.value) {
    ElMessage.error('GPS wajib tersedia. Ambil ulang lokasi menggunakan tombol Coba GPS Lagi.')
    return
  }

  const locationText = `${gpsPosition.value.latitude},${gpsPosition.value.longitude}`
  saving.value = true

  try {
    const photoData = new FormData()
    photoData.append('file', photoFile.value)
    photoData.append('lokasi', locationText)
    photoData.append('keterangan', form.value.keterangan.trim())

    const uploadedPhoto = await NexproAPI.uploadPhoto(photoData)

    if (!uploadedPhoto?.photo_path) {
      throw new Error('Server tidak mengembalikan lokasi file foto.')
    }

    await NexproAPI.createMaterialTransaction({
      project_id: selectedProjectId.value,
      rab_item_id: form.value.rab_item_id,
      tanggal: photoCapturedAt.value,
      jenis: 'Masuk',
      jumlah: form.value.jumlah,
      supplier: form.value.supplier.trim(),
      penerima: penerima.value.trim(),
      keterangan: form.value.keterangan.trim(),
      foto_surat_jalan: uploadedPhoto.photo_path,
      photo_captured_at: photoCapturedAt.value,
      latitude: gpsPosition.value.latitude,
      longitude: gpsPosition.value.longitude,
      location_accuracy_m: gpsPosition.value.accuracy,
      location_captured_at: gpsPosition.value.capturedAt,
    })

    ElMessage.success('Penerimaan material berhasil disimpan.')
    formVisible.value = false
    clearPhotoPreview()
    await loadTransactions()
  } catch (e: any) {
    ElMessage.error(e?.message || 'Gagal menyimpan penerimaan material.')
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  await Promise.all([loadProjects(), loadMasterData()])
})

onBeforeUnmount(() => {
  clearPhotoPreview()
  cleanupTransactionPhotos()
})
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
    color: #ffffff;
  }
  p {
    margin: 4px 0 0;
    color: rgb(255 255 255 / 78%);
  }
}
.main-card {
  border-radius: 10px;
}
.card-header,
.project-filter,
.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}
.card-header {
  flex-wrap: wrap;
  justify-content: space-between;
}
.project-filter {
  flex-wrap: wrap;
}
.state-message {
  padding: 35px 15px;
  color: #909399;
  text-align: center;
}
.error-message,
.warning-text {
  color: #e6a23c;
}
.photo-input {
  width: 100%;
  padding: 10px;
  border: 1px dashed #a8abb2;
  border-radius: 6px;
}
.photo-preview {
  margin-top: 12px;
  img {
    display: block;
    max-width: 100%;
    max-height: 260px;
    object-fit: contain;
    border-radius: 8px;
  }
}
.capture-info {
  margin-top: 10px;
  font-size: 13px;
  line-height: 1.8;
  color: #606266;
}
.project-select {
  width: 280px;
}
.filter-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  margin-bottom: 14px;
}
.date-range-picker {
  width: 310px;
}
.filter-toolbar .el-button {
  margin-left: 0;
}

@media (width <= 768px) {
  .nexpro-material-diterima {
    padding: 12px;
  }
  .page-header {
    margin-bottom: 14px;
    h1 {
      font-size: 18px;
    }
    p {
      font-size: 12px;
    }
  }
  .card-header,
  .header-actions,
  .project-filter,
  .filter-toolbar {
    flex-direction: column;
    gap: 8px;
    align-items: stretch;
  }
  .project-select,
  .date-range-picker,
  .filter-toolbar :deep(.el-date-editor),
  .filter-toolbar .el-button,
  .header-actions .el-button {
    width: 100% !important;
    max-width: 100%;
  }
  .material-table :deep(.el-table__cell) {
    padding: 6px 3px;
    font-size: 12px;
  }
  .material-table :deep(.cell) {
    padding: 0 3px;
    overflow-wrap: break-word;
  }
}
.print-report {
  display: none;
}

@page {
  size: A4 landscape;
  margin: 8mm;
}

@media print {
  :global(.el-header),
  :global(.el-aside),
  :global(.tabs-box),
  :global(.el-footer),
  :global(.screen-only),
  .page-header,
  .main-card {
    display: none !important;
  }
  .nexpro-material-diterima {
    padding: 0 !important;
    background: #ffffff !important;
  }
  .print-report {
    position: static;
    display: block !important;
    width: 100%;
    font-family: Arial, sans-serif;
    font-size: 9px;
    color: #000000;
    background: #ffffff;
  }
  .print-report h2,
  .print-report h3,
  .print-report > p {
    margin: 4px 0;
    text-align: center;
  }
  .print-table {
    width: 100%;
    margin-top: 14px;
    table-layout: auto;
    border-collapse: collapse;
  }
  .print-table th,
  .print-table td {
    padding: 4px;
    vertical-align: top;
    text-align: left;
    overflow-wrap: anywhere;
    border: 1px solid #333333;
  }
  .print-table th {
    font-weight: bold;
    background: #eeeeee !important;
  }
  .print-photo {
    max-width: 65px;
    max-height: 55px;
    object-fit: contain;
  }
  .print-footer {
    margin-top: 12px;
    text-align: right;
  }
}
</style>
