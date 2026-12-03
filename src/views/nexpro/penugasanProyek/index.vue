<template>
  <div class="nexpro-penugasan-proyek">
    <div class="page-header">
      <h1>Penugasan Proyek</h1>
      <p>Penugasan pelaksana ke proyek NEXPRO yang spesifik</p>
    </div>

    <div v-if="loading" class="loading-state">Memuat data penugasan...</div>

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
                <el-button type="primary" @click="buatPenugasan">Buat Penugasan Baru</el-button>
              </div>
            </template>
            <el-table v-if="assignmentList.length > 0" :data="assignmentList" style="width: 100%">
              <el-table-column prop="id" label="ID" width="80" />
              <el-table-column prop="project_id" label="Proyek ID" width="120" />
              <el-table-column prop="user_id" label="Pelaksana ID" width="120" />
              <el-table-column prop="role" label="Role" width="120" />
              <el-table-column prop="status" label="Status" width="120">
                <template #default="scope">
                  <el-tag :type="scope.row.status === 'Aktif' ? 'success' : 'info'">
                    {{ scope.row.status }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="created_at" label="Dibuat Pada" width="150" />
              <el-table-column label="Aksi" width="100">
                <template #default="scope">
                  <el-button size="small" type="primary" @click="editPenugasan(scope.row as ProjectAssignment)"
                    >Edit</el-button
                  >
                </template>
              </el-table-column>
            </el-table>
            <div v-else class="empty-state">Belum ada data penugasan proyek.</div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { NexproAPI, type ProjectAssignment } from '@/api/nexpro'

const loading = ref(false)
const error = ref<string | null>(null)
const assignmentList = ref<ProjectAssignment[]>([])

const loadData = async () => {
  loading.value = true
  error.value = null
  try {
    const res = await NexproAPI.getAssignments()
    assignmentList.value = res || []
  } catch (e: any) {
    error.value = e?.message || 'Gagal memuat data penugasan'
  } finally {
    loading.value = false
  }
}

const buatPenugasan = () => ElMessage.info('Endpoint POST /api/nexpro/assignments diperlukan dari backend')
const editPenugasan = (row: ProjectAssignment) => ElMessage.info(`Edit penugasan ID: ${row.id}`)
</script>

<style scoped lang="scss">
.nexpro-penugasan-proyek {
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
