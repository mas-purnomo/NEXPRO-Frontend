<template>
  <el-dropdown trigger="click">
    <div class="avatar">
      <span class="username">{{ username }}</span>
      <img src="@/assets/branding/foto_user.png" alt="avatar" />
    </div>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item @click="openDialog('infoRef')">
          <el-icon><User /></el-icon>{{ $t('header.personalData') }}
        </el-dropdown-item>
        <el-dropdown-item @click="openDialog('passwordRef')">
          <el-icon><Edit /></el-icon>{{ $t('header.changePassword') }}
        </el-dropdown-item>
        <el-dropdown-item divided @click="logout">
          <el-icon><SwitchButton /></el-icon>{{ $t('header.logout') }}
        </el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
  <!-- infoDialog -->
  <info-dialog ref="infoRef" />
  <!-- passwordDialog -->
  <password-dialog ref="passwordRef" />
</template>

<script setup lang="ts">
defineOptions({
  name: 'Avatar',
})
import { ElDropdown, ElDropdownItem, ElDropdownMenu, ElIcon, ElMessage, ElMessageBox } from 'element-plus'
import { computed, ref } from 'vue'
import { AuthApi } from '@/api/auth'
import { DemoAPI } from '@/api/demo'
import { useUserStore } from '@/stores/modules/user'
import InfoDialog from './InfoDialog.vue'
import PasswordDialog from './PasswordDialog.vue'
import { logoutWithRedirect } from '@/utils'
import { useRoute } from 'vue-router'

const route = useRoute()
const userStore = useUserStore()
const username = computed(() => userStore.userInfo.name)

// é€€å‡ºç™»å½•
const logout = () => {
  ElMessageBox.confirm('Apakah Anda yakin ingin keluar?', 'Konfirmasi', {
    confirmButtonText: 'Keluar',
    cancelButtonText: 'Batal',
    type: 'warning',
  }).then(async () => {
    // 1.æ‰§è¡Œé€€å‡ºç™»å½•æŽ¥å£
    if (userStore.userInfo.isDemo) {
      await DemoAPI.endSession().catch(() => {})
    }
    await AuthApi.logout()

    // 2.æ¸…é™¤ Token
    userStore.clearUserInfo()
    ElMessage.success('Berhasil keluar.')
    // 3.é‡å®šå‘åˆ°ç™»é™†é¡µ
    logoutWithRedirect(route)
  })
}

// æ‰“å¼€ä¿®æ”¹å¯†ç å’Œä¸ªäººä¿¡æ¯å¼¹çª—
const infoRef = ref<InstanceType<typeof InfoDialog> | null>(null)
const passwordRef = ref<InstanceType<typeof PasswordDialog> | null>(null)
const openDialog = (ref: string) => {
  if (ref == 'infoRef') {
    infoRef.value?.openDialog()
  }
  if (ref == 'passwordRef') {
    passwordRef.value?.openDialog()
  }
}
</script>

<style scoped lang="scss">
.avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  cursor: pointer;
  .username {
    margin: 0 20px;
    font-size: 15px;
    color: var(--el-header-text-color);
  }
  img {
    width: 40px;
    height: 40px;
    border-radius: 50%;
  }
}
</style>
