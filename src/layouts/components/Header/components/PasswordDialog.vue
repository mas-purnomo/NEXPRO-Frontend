<template>
  <el-dialog v-model="dialogVisible" title="Ubah kata sandi" width="500px" draggable>
    <span>Pengaturan kata sandi akun</span>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="dialogVisible = false">Batal</el-button>
        <el-button type="primary" @click="dialogVisible = false">Konfirmasi</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
defineOptions({
  name: 'PasswordDialog',
})
import { ElButton, ElDialog } from 'element-plus'
import { ref } from 'vue'

const dialogVisible = ref(false)
const openDialog = () => {
  dialogVisible.value = true
}

defineExpose({ openDialog })
</script>
