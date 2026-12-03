<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const pageTitle = computed(() => String(route.meta.title || 'Halaman NEXPRO'))
const isExternal = computed(() => route.meta.placeholderType === 'external')
</script>

<template>
  <div class="nexpro-placeholder">
    <el-card shadow="never">
      <div class="placeholder-content">
        <h2>{{ pageTitle }}</h2>

        <p v-if="isExternal">Alamat tujuan belum dikonfigurasi. Halaman ini menunggu penetapan tautan resmi NEXPRO.</p>

        <p v-else>
          Struktur halaman {{ pageTitle }} telah disiapkan. Fungsi operasional dan integrasi API akan dikembangkan pada
          tahap berikutnya.
        </p>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.nexpro-placeholder {
  width: 100%;
}
.placeholder-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
  justify-content: center;
  min-height: 180px;
  text-align: center;
}
.placeholder-content h2 {
  font-size: 20px;
  font-weight: 600;
}
.placeholder-content p {
  max-width: 520px;
  line-height: 1.7;
  color: var(--el-text-color-secondary);
}
</style>
