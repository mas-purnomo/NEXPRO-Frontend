<template>
  <section class="demo-room-page">
    <header class="demo-heading">
      <span class="eyebrow">RUANG DEMO</span>
      <h1>Coba NEXPRO secara langsung</h1>
      <p>Pilih peran Bos atau Pelaksana untuk membuka ruang kerja contoh dan mencoba fitur utama NEXPRO.</p>
    </header>

    <div class="demo-role-grid">
      <article class="demo-role-card">
        <img :src="bosAvatar" alt="" class="demo-avatar" />
        <div class="role-copy">
          <h2>Demo sebagai Bos</h2>
          <p>Kelola proyek, lihat ringkasan, dan jelajahi data perusahaan contoh.</p>
        </div>
        <el-button
          type="primary"
          class="start-demo-button"
          :loading="startingRole === 'Bos'"
          :disabled="Boolean(startingRole)"
          @click="startDemo('Bos')"
        >
          Mulai Demo Bos
        </el-button>
      </article>

      <article class="demo-role-card">
        <img :src="pelaksanaAvatar" alt="" class="demo-avatar" />
        <div class="role-copy">
          <h2>Demo sebagai Pelaksana</h2>
          <p>Lihat proyek tugas dan alur pencatatan pekerjaan lapangan.</p>
        </div>
        <el-button
          type="primary"
          class="start-demo-button"
          :loading="startingRole === 'Pelaksana'"
          :disabled="Boolean(startingRole)"
          @click="startDemo('Pelaksana')"
        >
          Mulai Demo Pelaksana
        </el-button>
      </article>
    </div>

    <p class="demo-safety-note">
      Ruang demo memakai data contoh yang terpisah dari data pelanggan. Setiap sesi berlangsung sementara dan tidak
      mengirim tagihan atau undangan nyata.
    </p>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import { DemoAPI, type DemoRole } from '@/api/demo'
import { useUserStore } from '@/stores/modules/user'
import { useAuthStore } from '@/stores/modules/auth'
import { initDynamicRouter } from '@/routers/modules/dynamicRouter'
import bosAvatar from '@/assets/branding/Bos.jpg'
import pelaksanaAvatar from '@/assets/branding/Pelaksana.jpg'

const router = useRouter()
const userStore = useUserStore()
const startingRole = ref<DemoRole | ''>('')

const clearDemoSession = async () => {
  if (userStore.getUserToken() && userStore.userInfo.isDemo) {
    await DemoAPI.endSession().catch(() => {})
  }
  const authStore = useAuthStore()
  authStore.flatMenuListGet.forEach(route => {
    if (route.name && router.hasRoute(route.name)) {
      router.removeRoute(route.name)
    }
  })
  await authStore.clearAuth()
  userStore.clearUserInfo()
}

const startDemo = async (role: DemoRole) => {
  if (userStore.getUserToken() && !userStore.userInfo.isDemo) {
    ElMessage.warning('Keluar dari akun aktif sebelum memulai ruang demo.')
    return
  }

  startingRole.value = role
  try {
    if (userStore.getUserToken() && userStore.userInfo.isDemo) {
      await clearDemoSession()
    }

    const session = await DemoAPI.startSession(role)
    userStore.setToken(session.token)
    userStore.setUserInfo({
      user_id: session.user.user_id,
      name: session.user.nama,
      email: session.user.email,
      role: session.user.role,
      company_id: session.user.company_id,
      nama_perusahaan: session.user.nama_perusahaan,
      isLoggedIn: true,
      isDemo: true,
    })

    const authStore = useAuthStore()
    await authStore.clearAuth()
    await initDynamicRouter()
    await router.replace('/nexpro/dashboard')
  } catch (error: unknown) {
    await clearDemoSession()
    const responseMessage = (error as { response?: { data?: { detail?: string; message?: string } } })?.response?.data
    ElMessage.error(
      responseMessage?.detail || responseMessage?.message || 'Ruang demo belum dapat dibuka. Silakan coba kembali.'
    )
  } finally {
    startingRole.value = ''
  }
}
</script>

<style scoped lang="scss">
.demo-room-page {
  box-sizing: border-box;
  width: min(1020px, 100%);
  padding: 64px 24px 56px;
  margin: 0 auto;
}
.demo-heading {
  max-width: 720px;
  margin: 0 auto 32px;
  text-align: center;
  .eyebrow {
    font-size: 12px;
    font-weight: 800;
    color: #e87924;
    letter-spacing: 1.5px;
  }
  h1 {
    margin: 10px 0;
    font-size: clamp(26px, 4vw, 38px);
    color: #18334d;
  }
  p {
    margin: 0;
    font-size: 15px;
    line-height: 1.7;
    color: #64748b;
  }
}
.demo-role-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}
.demo-role-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 270px;
  padding: 26px;
  text-align: center;
  background: #ffffff;
  border: 1px solid #dce3ec;
  border-radius: 14px;
  box-shadow: 0 10px 28px rgb(24 51 77 / 8%);
}
.demo-avatar {
  width: 76px;
  height: 76px;
  object-fit: cover;
  border-radius: 18px;
}
.role-copy {
  flex: 1;
  h2 {
    margin: 18px 0 8px;
    font-size: 19px;
    color: #18334d;
  }
  p {
    margin: 0 0 22px;
    font-size: 13px;
    line-height: 1.6;
    color: #64748b;
  }
}
.start-demo-button {
  width: 100%;
  max-width: 280px;
  font-weight: 700;
}
.demo-safety-note {
  max-width: 760px;
  margin: 24px auto 0;
  font-size: 12px;
  line-height: 1.7;
  color: #64748b;
  text-align: center;
}

@media (width <= 680px) {
  .demo-room-page {
    padding: 42px 16px 36px;
  }
  .demo-role-grid {
    grid-template-columns: 1fr;
    gap: 14px;
  }
  .demo-role-card {
    min-height: 250px;
    padding: 22px;
  }
}
</style>
