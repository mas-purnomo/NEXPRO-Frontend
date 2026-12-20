<template>
  <div class="nexpro-informasi-pekerjaan">
    <div class="page-header">
      <h1>Informasi Pekerjaan</h1>
      <p>Pemetaan Rencana Anggaran Biaya berdasarkan proyek.</p>
    </div>

    <div v-if="loading" class="loading-state">Memuat informasi pekerjaan...</div>

    <div v-else-if="error" class="error-state">
      <div class="error-message">{{ error }}</div>
      <el-button type="primary" @click="loadData"> Coba Lagi </el-button>
    </div>

    <el-card v-else>
      <template #header>
        <div class="card-header">
          <div class="header-filters">
            <el-select
              v-model="selectedProjectId"
              placeholder="Pilih proyek"
              filterable
              style="width: 280px"
              @change="handleProjectChange"
            >
              <el-option
                v-for="project in projects"
                :key="project.id"
                :label="`${project.kode} - ${project.nama}`"
                :value="project.id"
              />
            </el-select>

            <el-input
              v-model="searchQuery"
              placeholder="Cari pekerjaan, material, atau uraian..."
              clearable
              style="max-width: 360px"
            />
          </div>

          <div class="header-actions">
            <el-button :loading="loading" @click="loadData"> Muat Ulang </el-button>
            <el-button type="primary" :disabled="!selectedProjectId" @click="openAdd"> Tambah Item RAB </el-button>
          </div>
        </div>
      </template>

      <el-table :data="filteredRAB" stripe style="width: 100%">
        <el-table-column label="Jenis Pekerjaan" min-width="180">
          <template #default="scope">
            {{ pekerjaanName(scope.row.pekerjaan_id) }}
          </template>
        </el-table-column>

        <el-table-column label="Jenis Material" min-width="180">
          <template #default="scope">
            {{ materialName(scope.row.material_id) }}
          </template>
        </el-table-column>

        <el-table-column prop="uraian" label="Uraian" min-width="200" />

        <el-table-column prop="satuan" label="Satuan" width="100" />

        <el-table-column prop="volume_kontrak" label="Volume Kontrak" width="140" align="right" />

        <el-table-column label="Aksi" :width="isDemoSession ? 170 : 100" fixed="right">
          <template #default="scope">
            <el-button size="small" type="primary" @click="openEdit(scope.row as RABItem)"> Edit </el-button>
            <el-button v-if="isDemoSession" size="small" type="danger" @click="deleteItem(scope.row as RABItem)">
              Hapus
            </el-button>
          </template>
        </el-table-column>

        <template #empty>
          <el-empty
            :description="
              selectedProjectId ? 'Belum ada informasi pekerjaan untuk proyek ini.' : 'Pilih proyek terlebih dahulu.'
            "
          />
        </template>
      </el-table>

      <div class="table-footer">Jumlah item RAB: {{ filteredRAB.length }}</div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? 'Edit Informasi Pekerjaan' : 'Tambah Informasi Pekerjaan'"
      width="620px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
        <el-form-item label="Jenis Pekerjaan" prop="pekerjaan_id">
          <el-select
            v-model="form.pekerjaan_id"
            placeholder="Pilih jenis pekerjaan"
            filterable
            @change="handlePekerjaanChange"
            style="width: 100%"
          >
            <el-option v-for="item in pekerjaanList" :key="item.id" :label="item.nama" :value="item.id" />
          </el-select>
        </el-form-item>

        <el-form-item label="Jenis Material" prop="material_id">
          <el-select v-model="form.material_id" placeholder="Pilih jenis material" filterable style="width: 100%">
            <el-option v-for="item in materialList" :key="item.id" :label="item.nama" :value="item.id" />
          </el-select>
        </el-form-item>

        <el-form-item label="Uraian Pekerjaan" prop="uraian">
          <el-input v-model="form.uraian" type="textarea" :rows="2" placeholder="Masukkan uraian pekerjaan" />
        </el-form-item>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="Satuan" prop="satuan">
              <el-select v-model="form.satuan" placeholder="Pilih satuan" style="width: 100%">
                <el-option v-for="item in satuanOptions" :key="item" :label="item" :value="item" />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="Volume Kontrak" prop="volume_kontrak">
              <el-input-number v-model="form.volume_kontrak" :precision="3" :step="1" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false"> Batal </el-button>
        <el-button type="primary" :loading="saving" @click="saveItem"> Simpan </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'

const satuanOptions = ['M', 'M2', 'M3', 'Kg', 'Ton', 'Liter', 'Unit', 'Buah', 'Set', 'Zak', 'Ls']
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { NexproAPI, type Project, type MasterPekerjaan, type MasterMaterial, type RABItem } from '@/api/nexpro'
import { useUserStore } from '@/stores/modules/user'

const userStore = useUserStore()
const isDemoSession = computed(() => userStore.userInfo?.isDemo === true)

const loading = ref(false)
const saving = ref(false)
const error = ref<string | null>(null)
const searchQuery = ref('')

const projects = ref<Project[]>([])
const pekerjaanList = ref<MasterPekerjaan[]>([])
const materialList = ref<MasterMaterial[]>([])
const rabList = ref<RABItem[]>([])

const selectedProjectId = ref<number | undefined>(undefined)
const dialogVisible = ref(false)
const isEdit = ref(false)
const editingId = ref<number | null>(null)
const formRef = ref<FormInstance>()

const form = reactive({
  kode_item: '',
  uraian: '',
  pekerjaan_id: undefined as number | undefined,
  material_id: undefined as number | undefined,
  satuan: '',
  volume_kontrak: null as number | null,
})

const rules: FormRules = {
  pekerjaan_id: [{ required: true, message: 'Jenis pekerjaan wajib dipilih', trigger: 'change' }],
  material_id: [{ required: true, message: 'Jenis material wajib dipilih', trigger: 'change' }],
  kode_item: [
    {
      required: true,
      message: 'Kode RAB wajib diisi',
      trigger: 'blur',
    },
  ],
  uraian: [
    {
      required: true,
      message: 'Uraian pekerjaan wajib diisi',
      trigger: 'blur',
    },
  ],
  satuan: [
    {
      required: true,
      message: 'Satuan wajib diisi',
      trigger: 'blur',
    },
  ],
  volume_kontrak: [
    {
      required: true,
      type: 'number',
      message: 'Volume kontrak wajib diisi',
      trigger: 'change',
    },
  ],
}

const pekerjaanName = (id?: number) => pekerjaanList.value.find(item => item.id === id)?.nama || '-'

const materialName = (id?: number) => materialList.value.find(item => item.id === id)?.nama || '-'

const handlePekerjaanChange = (id?: number) => {
  const selected = pekerjaanList.value.find(item => item.id === id)

  if (selected) {
    form.uraian = selected.nama
  }
}

const filteredRAB = computed(() => {
  const keyword = searchQuery.value.trim().toLowerCase()

  if (!keyword) {
    return rabList.value
  }

  return rabList.value.filter(item => {
    const values = [
      item.uraian,
      item.satuan,
      pekerjaanName(item.pekerjaan_id),
      materialName(item.material_id),
      String(item.volume_kontrak),
    ]

    return values.some(value =>
      String(value ?? '')
        .toLowerCase()
        .includes(keyword)
    )
  })
})

const loadRABData = async () => {
  if (!selectedProjectId.value) {
    rabList.value = []
    return
  }

  const result = await NexproAPI.getRABItems({
    project_id: selectedProjectId.value,
  })

  rabList.value = Array.isArray(result) ? result : []
}

const loadData = async () => {
  loading.value = true
  error.value = null

  try {
    const [projectData, pekerjaanData, materialData] = await Promise.all([
      NexproAPI.getProjects({ active_only: false }),
      NexproAPI.getPekerjaan({ active_only: true }),
      NexproAPI.getMaterials({ active_only: true }),
    ])

    projects.value = Array.isArray(projectData) ? projectData : []
    pekerjaanList.value = Array.isArray(pekerjaanData) ? pekerjaanData : []
    materialList.value = Array.isArray(materialData) ? materialData : []

    if (!selectedProjectId.value || !projects.value.some(item => item.id === selectedProjectId.value)) {
      selectedProjectId.value = projects.value[0]?.id
    }

    await loadRABData()
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : 'Gagal memuat informasi pekerjaan'
  } finally {
    loading.value = false
  }
}

const handleProjectChange = async () => {
  searchQuery.value = ''
  loading.value = true
  error.value = null

  try {
    await loadRABData()
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : 'Gagal memuat data RAB'
    rabList.value = []
  } finally {
    loading.value = false
  }
}

const resetForm = () => {
  form.kode_item = ''
  form.uraian = ''
  form.pekerjaan_id = undefined
  form.material_id = undefined
  form.satuan = ''
  form.volume_kontrak = null

  editingId.value = null
  isEdit.value = false
  formRef.value?.clearValidate()
}

const openAdd = () => {
  resetForm()
  dialogVisible.value = true
}

const openEdit = (item: RABItem) => {
  resetForm()

  isEdit.value = true
  editingId.value = item.id

  form.kode_item = item.kode_item
  form.uraian = item.uraian
  form.pekerjaan_id = item.pekerjaan_id ?? undefined
  form.material_id = item.material_id ?? undefined
  form.satuan = item.satuan
  form.volume_kontrak = item.volume_kontrak

  dialogVisible.value = true
}

const saveItem = async () => {
  if (!formRef.value || !selectedProjectId.value) {
    ElMessage.warning('Pilih proyek terlebih dahulu.')
    return
  }

  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) {
    return
  }

  if (form.volume_kontrak === null) {
    ElMessage.warning('Volume kontrak wajib diisi.')
    return
  }

  if (form.pekerjaan_id === undefined || form.material_id === undefined) {
    ElMessage.warning('Jenis pekerjaan dan jenis material wajib dipilih.')
    return
  }

  saving.value = true

  try {
    const payload = {
      kode_item: editingId.value
        ? form.kode_item.trim()
        : `RAB-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      uraian: form.uraian.trim(),
      satuan: form.satuan.trim(),
      volume_kontrak: form.volume_kontrak,
    }

    if (isEdit.value && editingId.value !== null) {
      const updatePayload: Partial<RABItem> = { ...payload }

      updatePayload.pekerjaan_id = form.pekerjaan_id
      updatePayload.material_id = form.material_id

      const previous = rabList.value.find(item => item.id === editingId.value)
      const identityChanged = Boolean(
        previous &&
        (previous.pekerjaan_id !== form.pekerjaan_id ||
          previous.material_id !== form.material_id ||
          previous.satuan !== form.satuan.trim())
      )
      if (identityChanged) {
        try {
          const { value: reason } = await ElMessageBox.prompt(
            'Item ini akan memiliki identitas atau satuan baru. Catatan transaksi lama tetap tersimpan dengan data saat transaksi dibuat. Masukkan alasan koreksi:',
            'Konfirmasi Koreksi RAB',
            {
              confirmButtonText: 'Lanjutkan',
              cancelButtonText: 'Batal',
              inputPlaceholder: 'Alasan koreksi',
              inputValidator: value => Boolean(value?.trim()) || 'Alasan koreksi wajib diisi',
            }
          )
          updatePayload.konfirmasi_perubahan_identitas = true
          updatePayload.alasan_perubahan = reason.trim()
        } catch {
          return
        }
      }

      await NexproAPI.updateRABItem(editingId.value, updatePayload)
      ElMessage.success('Informasi pekerjaan berhasil diperbarui')
    } else {
      await NexproAPI.createRABItem({
        ...payload,
        project_id: selectedProjectId.value,
        pekerjaan_id: form.pekerjaan_id,
        material_id: form.material_id,
      })
      ElMessage.success('Informasi pekerjaan berhasil ditambahkan')
    }

    dialogVisible.value = false
    await loadRABData()
  } catch (e: unknown) {
    ElMessage.error(e instanceof Error ? e.message : 'Gagal menyimpan informasi pekerjaan')
  } finally {
    saving.value = false
  }
}

const deleteItem = async (item: RABItem) => {
  if (!isDemoSession.value) {
    return
  }
  try {
    await ElMessageBox.confirm(
      `Hapus item RAB "${item.uraian}"? Jika sudah memiliki transaksi, item akan diarsipkan agar riwayat tetap utuh.`,
      'Konfirmasi Hapus RAB (Demo)',
      {
        confirmButtonText: 'Hapus',
        cancelButtonText: 'Batal',
        type: 'warning',
      }
    )
    const res = await NexproAPI.deleteRABItem(item.id)
    ElMessage.success(res?.archived ? 'Item RAB memiliki transaksi sehingga diarsipkan.' : 'Item RAB berhasil dihapus.')
    await loadData()
  } catch (e: unknown) {
    if (e === 'cancel' || e === 'close') {
      return
    }
    ElMessage.error(e instanceof Error ? e.message : 'Gagal menghapus item RAB')
  }
}

onMounted(loadData)
</script>

<style scoped lang="scss">
.nexpro-informasi-pekerjaan {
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
.error-state {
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
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
}
.header-filters,
.header-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}
.table-footer {
  padding-top: 14px;
  font-size: 13px;
  color: #909399;
}

@media (width <= 768px) {
  .header-filters,
  .header-actions {
    width: 100%;
  }
  .header-filters > *,
  .header-actions > * {
    width: 100%;
    max-width: 100% !important;
  }
}
</style>
