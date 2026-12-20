<template>
  <div class="nexpro-undangan-pelaksana">
    <div class="page-header">
      <h1>Undangan Pelaksana</h1>
      <p>Kelola undangan aktivasi akun Pelaksana perusahaan.</p>
    </div>

    <div v-if="!canManage" class="error-state">Halaman ini hanya dapat diakses oleh Bos.</div>

    <div v-else-if="loading" class="loading-state">Memuat data undangan...</div>

    <div v-else-if="error" class="error-state">
      <div class="error-message">{{ error }}</div>
      <el-button type="primary" @click="loadData">Coba Lagi</el-button>
    </div>

    <el-card v-else>
      <template #header>
        <div class="card-header">
          <el-input
            v-model="searchQuery"
            placeholder="Cari kode, nama, atau email..."
            clearable
            style="max-width: 360px"
          />
          <el-button type="primary" @click="loadData"> Muat Ulang </el-button>
        </div>
      </template>

      <el-alert
        title="Undangan berlaku selama 24 jam. Tautan aktivasi harus dibagikan secara manual kepada Pelaksana."
        type="info"
        :closable="false"
        show-icon
        class="info-alert"
      />

      <el-table :data="filteredRows" stripe style="width: 100%">
        <el-table-column prop="kode_pelaksana" label="Kode" width="120" />
        <el-table-column prop="nama" label="Nama Pelaksana" min-width="180" />
        <el-table-column prop="email" label="Email" min-width="190">
          <template #default="scope">
            {{ scope.row.email || '-' }}
          </template>
        </el-table-column>

        <el-table-column label="Status Undangan" width="155">
          <template #default="scope">
            <el-tag :type="statusType(scope.row.status)">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="Berlaku Sampai" min-width="170">
          <template #default="scope">
            {{ scope.row.expires_at ? formatDate(scope.row.expires_at) : '-' }}
          </template>
        </el-table-column>

        <el-table-column label="Aksi" min-width="230" fixed="right">
          <template #default="scope">
            <el-button
              v-if="!scope.row.user_id && scope.row.status !== 'Menunggu'"
              size="small"
              type="primary"
              :loading="processingId === scope.row.id"
              :disabled="!isValidEmail(scope.row.email)"
              @click="createInvitation(scope.row as InvitationRow)"
            >
              Buat Undangan
            </el-button>

            <el-button
              v-if="scope.row.status === 'Menunggu'"
              size="small"
              type="success"
              @click="showInvitationLink(scope.row as InvitationRow)"
            >
              Lihat Tautan
            </el-button>

            <el-button
              v-if="scope.row.status === 'Menunggu'"
              size="small"
              type="danger"
              :loading="processingId === scope.row.id"
              @click="revokeInvitation(scope.row as InvitationRow)"
            >
              Cabut
            </el-button>

            <el-tag v-if="scope.row.user_id" type="success"> Akun Aktif </el-tag>

            <el-tooltip
              v-if="!scope.row.user_id && !isValidEmail(scope.row.email)"
              content="Lengkapi email valid pada menu Daftar Pelaksana."
              placement="top"
            >
              <el-tag type="warning">Email belum valid</el-tag>
            </el-tooltip>
          </template>
        </el-table-column>

        <template #empty>
          <el-empty description="Belum ada data Pelaksana." />
        </template>
      </el-table>
    </el-card>

    <el-dialog v-model="linkDialogVisible" title="Tautan Aktivasi Pelaksana" width="560px" destroy-on-close>
      <p>
        Bagikan tautan berikut kepada
        <strong>{{ selectedInvitation?.nama }}</strong
        >.
      </p>
      <el-input v-model="activationUrl" type="textarea" :rows="3" readonly />
      <p class="link-note">
        Tautan hanya berlaku sampai {{ selectedInvitation ? formatDate(selectedInvitation.expires_at) : '-' }}. Jangan
        membagikan tautan ini kepada orang lain.
      </p>
      <template #footer>
        <el-button @click="linkDialogVisible = false">Tutup</el-button>
        <el-button type="primary" @click="copyLink"> Salin Tautan </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  NexproAPI,
  type Pelaksana,
  type PelaksanaInvitation,
  type CreatePelaksanaInvitationResponse,
} from '@/api/nexpro'
import { useUserStore } from '@/stores/modules/user'

interface InvitationRow extends Pelaksana {
  status: string
  invitation_id?: number
  expires_at?: string
}

const router = useRouter()
const userStore = useUserStore()
const canManage = computed(() => userStore.userInfo?.role === 'Bos')

const loading = ref(false)
const error = ref<string | null>(null)
const searchQuery = ref('')
const rows = ref<InvitationRow[]>([])
const processingId = ref<number | null>(null)

const linkDialogVisible = ref(false)
const activationUrl = ref('')
const selectedInvitation = ref<PelaksanaInvitation | null>(null)

const filteredRows = computed(() => {
  const keyword = searchQuery.value.trim().toLowerCase()
  if (!keyword) {
    return rows.value
  }

  return rows.value.filter(item =>
    [item.kode_pelaksana, item.nama, item.email || '', item.status].some(value => value.toLowerCase().includes(keyword))
  )
})

const isValidEmail = (email?: string) => !!email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())

const formatDate = (value: string) => {
  if (!value) {
    return '-'
  }
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? '-'
    : date.toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
}

const statusType = (status: string) => {
  if (status === 'Menunggu') {
    return 'warning'
  }
  if (status === 'Digunakan') {
    return 'success'
  }
  if (status === 'Kedaluwarsa' || status === 'Dicabut') {
    return 'info'
  }
  return 'info'
}

const loadData = async () => {
  loading.value = true
  error.value = null

  try {
    const [pelaksana, invitations] = await Promise.all([NexproAPI.getPelaksana(), NexproAPI.getPelaksanaInvitations()])

    const invitationMap = new Map<number, PelaksanaInvitation>()
    ;(invitations || []).forEach(item => {
      const current = invitationMap.get(item.pelaksana_id)
      if (!current || new Date(item.created_at).getTime() > new Date(current.created_at).getTime()) {
        invitationMap.set(item.pelaksana_id, item)
      }
    })

    rows.value = (pelaksana || []).map((item: Pelaksana) => {
      const invitation = invitationMap.get(item.id)
      return {
        ...item,
        status: item.user_id ? 'Digunakan' : invitation?.status || 'Belum Diundang',
        invitation_id: invitation?.id,
        expires_at: invitation?.expires_at,
      }
    })
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : 'Gagal memuat data undangan'
  } finally {
    loading.value = false
  }
}

const createInvitation = async (item: InvitationRow) => {
  if (!canManage.value || item.user_id || !isValidEmail(item.email)) {
    return
  }

  processingId.value = item.id
  try {
    const response = await NexproAPI.createPelaksanaInvitation(item.id)
    const result = response as unknown as CreatePelaksanaInvitationResponse

    if (!result?.token) {
      throw new Error('Token undangan tidak diterima dari server.')
    }

    const resolved = router.resolve({
      name: 'activatePelaksana',
      query: { token: result.token },
    })

    activationUrl.value = `${window.location.origin}${resolved.href}`
    selectedInvitation.value = {
      id: 0,
      pelaksana_id: item.id,
      kode_pelaksana: item.kode_pelaksana,
      nama: result.nama || item.nama,
      email: result.email || item.email || '',
      status: 'Menunggu',
      expires_at: result.expires_at,
      created_at: new Date().toISOString(),
    }

    linkDialogVisible.value = true
    ElMessage.success('Undangan berhasil dibuat.')
    await loadData()
  } catch (e: unknown) {
    ElMessage.error(e instanceof Error ? e.message : 'Gagal membuat undangan')
  } finally {
    processingId.value = null
  }
}

const showInvitationLink = async (item: InvitationRow) => {
  try {
    await ElMessageBox.alert(
      'Tautan aktivasi hanya ditampilkan satu kali saat undangan dibuat. Untuk alasan keamanan, token tidak disimpan dalam daftar undangan. Jika tautan hilang, cabut undangan lama lalu buat undangan baru.',
      'Tautan Tidak Tersedia',
      { confirmButtonText: 'Mengerti', type: 'info' }
    )
  } catch {
    // Dialog ditutup pengguna.
  }
}

const revokeInvitation = async (item: InvitationRow) => {
  if (!item.invitation_id || item.status !== 'Menunggu') {
    return
  }

  try {
    await ElMessageBox.confirm(
      `Cabut undangan untuk ${item.nama}? Tautan aktivasi tersebut tidak dapat digunakan lagi.`,
      'Konfirmasi Pencabutan',
      { confirmButtonText: 'Cabut Undangan', cancelButtonText: 'Batal', type: 'warning' }
    )

    processingId.value = item.id
    await NexproAPI.revokePelaksanaInvitation(item.invitation_id)
    ElMessage.success('Undangan berhasil dicabut.')
    await loadData()
  } catch (e: unknown) {
    if (e !== 'cancel' && e !== 'close') {
      ElMessage.error(e instanceof Error ? e.message : 'Gagal mencabut undangan')
    }
  } finally {
    processingId.value = null
  }
}

const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(activationUrl.value)
    ElMessage.success('Tautan aktivasi berhasil disalin.')
  } catch {
    ElMessage.error('Gagal menyalin. Silakan salin tautan secara manual.')
  }
}

onMounted(() => {
  if (canManage.value) {
    loadData()
  }
})
</script>

<style scoped>
.nexpro-undangan-pelaksana {
  padding: 20px;
}
.page-header {
  margin-bottom: 20px;
}
.page-header h1 {
  margin: 0 0 8px;
  font-size: 24px;
}
.page-header p {
  margin: 0;
  color: var(--el-text-color-secondary);
}
.card-header {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
}
.info-alert {
  margin-bottom: 18px;
}
.loading-state,
.error-state {
  padding: 30px;
  text-align: center;
}
.error-message {
  margin-bottom: 16px;
  color: var(--el-color-danger);
}
.link-note {
  margin-top: 12px;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

@media (width <= 640px) {
  .nexpro-undangan-pelaksana {
    padding: 12px;
  }
}
</style>
