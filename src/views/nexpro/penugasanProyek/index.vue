<template>
  <div class="nexpro-penugasan-proyek">
    <div class="page-header">
      <h1>Penugasan Pelaksana</h1>
      <p>Kelola penempatan Pelaksana pada proyek perusahaan.</p>
    </div>

    <el-alert
      v-if="!isBos"
      title="Halaman Penugasan Proyek hanya dapat dikelola oleh Bos."
      type="warning"
      :closable="false"
      show-icon
    />

    <template v-else>
      <div v-if="loading" class="loading-state">Memuat data penugasan...</div>

      <div v-else-if="error" class="error-state">
        <el-alert :title="error" type="error" :closable="false" show-icon />
        <el-button type="primary" @click="loadData">Coba Lagi</el-button>
      </div>

      <el-card v-else shadow="never">
        <template #header>
          <div class="card-header">
            <div>
              <h2>Daftar Penugasan</h2>
              <p>{{ assignmentList.length }} catatan penugasan</p>
            </div>
            <el-button type="primary" @click="openAdd"> Buat Penugasan </el-button>
          </div>
        </template>

        <el-table :data="assignmentList" stripe style="width: 100%" row-key="id">
          <el-table-column prop="project_kode" label="Kode Proyek" width="135" />

          <el-table-column prop="project_nama" label="Nama Proyek" min-width="180" />

          <el-table-column prop="user_nama" label="Nama Pelaksana" min-width="180" />

          <el-table-column prop="user_email" label="Email Akun" min-width="190" />

          <el-table-column label="Status" width="120">
            <template #default="scope">
              <el-tag :type="scope.row.status === 'Aktif' ? 'success' : 'info'">
                {{ scope.row.status }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="Aksi" width="145" fixed="right">
            <template #default="scope">
              <el-button
                v-if="scope.row.status === 'Aktif'"
                size="small"
                type="danger"
                @click="changeStatus(scope.row as ProjectAssignment, 'Nonaktif')"
              >
                Nonaktifkan
              </el-button>

              <el-button
                v-else
                size="small"
                type="success"
                @click="changeStatus(scope.row as ProjectAssignment, 'Aktif')"
              >
                Aktifkan
              </el-button>
            </template>
          </el-table-column>

          <template #empty>
            <el-empty description="Belum ada penugasan proyek." />
          </template>
        </el-table>

        <el-alert
          v-if="unlinkedPelaksanaCount > 0"
          class="account-info"
          type="info"
          :closable="false"
          show-icon
          :title="`${unlinkedPelaksanaCount} Pelaksana belum memiliki akun aktif yang terhubung. Selesaikan proses undangan terlebih dahulu.`"
        />
      </el-card>
    </template>

    <el-dialog v-model="dialogVisible" title="Buat Penugasan Pelaksana" width="520px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
        <el-form-item label="Proyek" prop="project_id">
          <el-select v-model="form.project_id" placeholder="Pilih proyek aktif" filterable style="width: 100%">
            <el-option
              v-for="project in projectList"
              :key="project.id"
              :label="`${project.kode} - ${project.nama}`"
              :value="project.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="Pelaksana" prop="user_id">
          <el-select
            v-model="form.user_id"
            placeholder="Pilih Pelaksana yang sudah diundang"
            filterable
            style="width: 100%"
          >
            <el-option
              v-for="person in availablePelaksana"
              :key="person.id"
              :label="`${person.kode_pelaksana} - ${person.nama}`"
              :value="person.user_id!"
            >
              <div class="person-option">
                <span>{{ person.kode_pelaksana }} - {{ person.nama }}</span>
                <small>{{ person.email || 'Email tidak tersedia' }}</small>
              </div>
            </el-option>
          </el-select>

          <div class="field-hint">Pilihan hanya menampilkan Pelaksana yang sudah terhubung dengan akun NEXPRO.</div>
        </el-form-item>

        <el-alert
          v-if="!availablePelaksana.length"
          title="Belum ada Pelaksana yang dapat ditugaskan. Buat Master Pelaksana, kirim undangan, dan selesaikan aktivasi akun terlebih dahulu."
          type="warning"
          :closable="false"
          show-icon
        />
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">Batal</el-button>
        <el-button type="primary" :loading="saving" :disabled="!availablePelaksana.length" @click="saveAssignment">
          Simpan Penugasan
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { NexproAPI, type Pelaksana, type Project, type ProjectAssignment } from '@/api/nexpro'
import { useUserStore } from '@/stores/modules/user'

const userStore = useUserStore()
const isBos = computed(() => userStore.userInfo?.role === 'Bos')

const loading = ref(false)
const saving = ref(false)
const error = ref<string | null>(null)

const assignmentList = ref<ProjectAssignment[]>([])
const projectList = ref<Project[]>([])
const pelaksanaList = ref<Pelaksana[]>([])

const dialogVisible = ref(false)
const formRef = ref<FormInstance>()

const form = reactive<{
  project_id: number | null
  user_id: number | null
}>({
  project_id: null,
  user_id: null,
})

const rules: FormRules = {
  project_id: [{ required: true, message: 'Proyek wajib dipilih', trigger: 'change' }],
  user_id: [{ required: true, message: 'Pelaksana wajib dipilih', trigger: 'change' }],
}

const eligiblePelaksana = computed(() =>
  pelaksanaList.value.filter(person => Number.isInteger(person.user_id) && Number(person.user_id) > 0)
)

const unlinkedPelaksanaCount = computed(() => pelaksanaList.value.filter(person => !person.user_id).length)

const availablePelaksana = computed(() => {
  if (form.project_id === null) {
    return []
  }

  return eligiblePelaksana.value.filter(person => {
    const alreadyActive = assignmentList.value.some(
      assignment =>
        assignment.project_id === form.project_id &&
        assignment.user_id === person.user_id &&
        assignment.status === 'Aktif'
    )

    return !alreadyActive
  })
})

const loadData = async () => {
  if (!isBos.value) {
    return
  }

  loading.value = true
  error.value = null

  try {
    const [assignments, projects, pelaksana] = await Promise.all([
      NexproAPI.getAssignments(),
      NexproAPI.getProjects({ active_only: true }),
      NexproAPI.getPelaksana(),
    ])

    assignmentList.value = assignments || []
    projectList.value = (projects || []).filter(project => project.status === 'Aktif')
    pelaksanaList.value = pelaksana || []
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : 'Gagal memuat data penugasan.'
  } finally {
    loading.value = false
  }
}

const resetForm = () => {
  form.project_id = null
  form.user_id = null
  formRef.value?.clearValidate()
}

const openAdd = () => {
  if (!isBos.value) {
    ElMessage.error('Hanya Bos yang dapat membuat penugasan.')
    return
  }

  if (!projectList.value.length) {
    ElMessage.warning('Belum ada proyek aktif yang dapat ditugaskan.')
    return
  }

  if (!eligiblePelaksana.value.length) {
    ElMessage.warning('Belum ada Pelaksana yang memiliki akun NEXPRO terhubung.')
    return
  }

  resetForm()
  dialogVisible.value = true
}

const saveAssignment = async () => {
  if (!isBos.value || !formRef.value) {
    return
  }

  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) {
    return
  }

  if (form.project_id === null || form.user_id === null) {
    return
  }

  saving.value = true

  try {
    await NexproAPI.createAssignment({
      project_id: form.project_id,
      user_id: form.user_id,
    })

    ElMessage.success('Pelaksana berhasil ditugaskan ke proyek.')
    dialogVisible.value = false
    resetForm()
    await loadData()
  } catch (e: unknown) {
    ElMessage.error(e instanceof Error ? e.message : 'Gagal membuat penugasan.')
  } finally {
    saving.value = false
  }
}

const changeStatus = async (row: ProjectAssignment, status: 'Aktif' | 'Nonaktif') => {
  if (!isBos.value) {
    return
  }

  const personName = row.user_nama || `Akun ${row.user_id}`
  const projectName = row.project_nama || `Proyek ${row.project_id}`

  try {
    await ElMessageBox.confirm(
      status === 'Nonaktif'
        ? `Nonaktifkan penugasan ${personName} pada proyek ${projectName}?`
        : `Aktifkan kembali penugasan ${personName} pada proyek ${projectName}?`,
      'Konfirmasi Penugasan',
      {
        confirmButtonText: status === 'Aktif' ? 'Aktifkan' : 'Nonaktifkan',
        cancelButtonText: 'Batal',
        type: status === 'Aktif' ? 'success' : 'warning',
      }
    )

    await NexproAPI.updateAssignment(row.id, { status })

    ElMessage.success(status === 'Aktif' ? 'Penugasan berhasil diaktifkan.' : 'Penugasan berhasil dinonaktifkan.')

    await loadData()
  } catch (e: unknown) {
    if (e === 'cancel' || e === 'close') {
      return
    }

    ElMessage.error(e instanceof Error ? e.message : 'Gagal memperbarui status penugasan.')
  }
}

onMounted(loadData)
</script>

<style scoped lang="scss">
.nexpro-penugasan-proyek {
  width: 100%;
  padding: 12px 0;
}
.page-header {
  margin-bottom: 22px;
  h1 {
    margin: 0;
    font-size: 22px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }
  p {
    margin: 6px 0 0;
    line-height: 1.6;
    color: var(--el-text-color-secondary);
  }
}
.card-header {
  display: flex;
  gap: 16px;
  align-items: center;
  justify-content: space-between;
  h2 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
  }
  p {
    margin: 5px 0 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
}
.loading-state,
.error-state {
  padding: 36px 20px;
  text-align: center;
}
.error-state {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.account-info {
  margin-top: 18px;
}
.person-option {
  display: flex;
  flex-direction: column;
  gap: 3px;
  small {
    font-size: 11px;
    color: var(--el-text-color-secondary);
  }
}
.field-hint {
  margin-top: 6px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--el-text-color-secondary);
}

@media (width <= 640px) {
  .card-header {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
