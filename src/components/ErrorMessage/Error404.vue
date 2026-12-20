<template>
  <div class="not-container">
    <img src="@/assets/images/404.png" class="not-img" alt="404" />
    <div class="not-detail">
      <h2>404</h2>
      <h4>Maaf, halaman yang Anda cari tidak ditemukan.</h4>
      <el-button type="primary" @click="router.back">Kembali</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: '404' })
import { ElButton } from 'element-plus'
import { useRouter } from 'vue-router'
const router = useRouter()
</script>

<style scoped lang="scss">
@use './index';
</style>
