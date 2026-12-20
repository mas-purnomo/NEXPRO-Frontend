<template>
  <div class="not-container">
    <img src="@/assets/images/500.png" class="not-img" alt="500" />
    <div class="not-detail">
      <h2>500</h2>
      <h4>Terjadi kesalahan pada server. Silakan coba lagi.</h4>
      <el-button type="primary" @click="router.back">Kembali</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: '500' })
import { ElButton } from 'element-plus'
import { useRouter } from 'vue-router'
const router = useRouter()
</script>

<style scoped lang="scss">
@use './index';
</style>
