<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { NexproAPI, type MasterMaterial } from '@/api/nexpro'

const loading = ref(false)
const error = ref<string | null>(null)
const searchQuery = ref('')
const materialList = ref<MasterMaterial[]>([])

const filteredMaterials = computed(() => {
  const keyword = searchQuery.value.trim().toLowerCase()

  if (!keyword) {
    return materialList.value
  }

  return materialList.value.filter(item =>
    [item.kode, item.nama, item.status].some(value =>
      String(value ?? '')
        .toLowerCase()
        .includes(keyword)
    )
  )
})

const loadData = async () => {
  loading.value = true
  error.value = null

  try {
    const res = await NexproAPI.getMaterials({ active_only: true })
    materialList.value = Array.isArray(res) ? res : []
  } catch (e: any) {
    error.value = e?.message || 'Gagal memuat katalog material'
  } finally {
    loading.value = false
  }
}

onMounted(loadData)
</script>

<template>
  <div class="nexpro-jenis-material">
    <div class="page-header">
      <h1>Jenis Material</h1>
      <p>Daftar katalog jenis material NEXPRO</p>
    </div>

    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <el-input v-model="searchQuery" placeholder="Cari kode atau nama material..." clearable size="default" />
          <el-button type="primary" :loading="loading" @click="loadData"> Muat Ulang </el-button>
        </div>
      </template>

      <div v-if="loading" class="state-message">Memuat katalog material...</div>

      <div v-else-if="error" class="state-message error-message">
        <p>{{ error }}</p>
        <el-button type="primary" @click="loadData">Coba Lagi</el-button>
      </div>

      <el-table v-else :data="filteredMaterials" style="width: 100%" empty-text="Belum ada data jenis material.">
        <el-table-column prop="kode" label="Kode Material" width="160" />
        <el-table-column prop="nama" label="Nama Material" min-width="220" />
        <el-table-column prop="status" label="Status" width="130">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'Aktif' ? 'success' : 'danger'">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="Tanggal Dibuat" min-width="180" />
      </el-table>

      <div class="table-footer">Jumlah data: {{ filteredMaterials.length }}</div>
    </el-card>
  </div>
</template>

<style scoped lang="scss">
.nexpro-jenis-material {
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
.card-header {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  .el-input {
    max-width: 360px;
  }
}
.state-message {
  padding: 40px;
  color: #909399;
  text-align: center;
}
.error-message {
  color: #f56c6c;
}
.table-footer {
  padding-top: 14px;
  font-size: 13px;
  color: #909399;
}
</style>
