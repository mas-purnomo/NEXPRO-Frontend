<template>
  <el-form ref="loginFormRef" :model="loginForm" :rules="loginRules" size="large">
    <el-form-item prop="accountType">
      <el-select
        v-model="loginForm.accountType"
        placeholder="Pilih Pengguna"
        style="width: 100%"
        @change="emit('account-type-change', $event)"
      >
        <el-option label="Administrator" value="Administrator" />
        <el-option label="Bos" value="Bos" />
        <el-option label="Pelaksana" value="Pelaksana" />
      </el-select>
    </el-form-item>
    <el-form-item prop="email">
      <el-input v-model="loginForm.email" name="username" autocomplete="username" placeholder="Email">
        <template #prefix>
          <el-icon class="el-input__icon">
            <user />
          </el-icon>
        </template>
      </el-input>
    </el-form-item>
    <el-form-item prop="password">
      <el-input
        v-model="loginForm.password"
        name="password"
        type="password"
        placeholder="Masukkan password"
        show-password
        autocomplete="current-password"
      >
        <template #prefix>
          <el-icon class="el-input__icon">
            <lock />
          </el-icon>
        </template>
      </el-input>
    </el-form-item>
  </el-form>
  <div class="login-guide">
    <p><strong>Username:</strong> Gunakan alamat email yang terdaftar di NEXPRO.</p>
    <p><strong>Password:</strong> Masukkan kata sandi akun Anda.</p>
    <p>
      Tips: Jika browser menawarkan penyimpanan password, pilih Simpan. Pada login berikutnya, pilih akun yang tersimpan
      untuk mengisi otomatis.
    </p>
  </div>
  <div class="login-btn">
    <el-button :icon="CircleClose" round size="large" @click="resetForm(loginFormRef)"> Bersihkan </el-button>
    <el-button :icon="UserFilled" round size="large" type="primary" :loading="loading" @click="login(loginFormRef)">
      Masuk
    </el-button>
  </div>
</template>

<script setup lang="ts">
import { ElButton, ElForm, ElFormItem, ElIcon, ElInput, ElNotification, ElOption, ElSelect } from 'element-plus'
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getTimeState, parseRedirect } from '@/utils'
import { AuthApi, type ReqLoginForm } from '@/api/auth'
import { useUserStore } from '@/stores/modules/user'
import { useTabsStore } from '@/stores/modules/tabs'
import { useKeepAliveStore } from '@/stores/modules/keepAlive'
import { initDynamicRouter } from '@/routers/modules/dynamicRouter'
import { CircleClose, UserFilled } from '@element-plus/icons-vue'
import { useLoadingStore } from '@/stores/modules/loading'
import { storeToRefs } from 'pinia'
import { useDictStore } from '@/stores/modules/dict'

// todo caps lock
// todo forget password
// todo remember me
const router = useRouter()
const route = useRoute()
const emit = defineEmits<{
  (event: 'account-type-change', accountType: '' | 'Administrator' | 'Bos' | 'Pelaksana'): void
}>()
const userStore = useUserStore()
const tabsStore = useTabsStore()
const keepAliveStore = useKeepAliveStore()

type FormInstance = InstanceType<typeof ElForm>
const loginFormRef = ref<FormInstance>()
const loginRules = reactive({
  accountType: [{ required: true, message: 'Silakan pilih jenis pengguna', trigger: 'change' }],
  email: [{ required: true, message: 'Email wajib diisi', trigger: 'blur' }],
  password: [{ required: true, message: 'Kata sandi wajib diisi', trigger: 'blur' }],
})

const { loading } = storeToRefs(useLoadingStore())
const loginForm = reactive<ReqLoginForm & { accountType: '' | 'Administrator' | 'Bos' | 'Pelaksana' }>({
  accountType: '',
  email: '',
  password: '',
})

// login
const login = (formEl: FormInstance | undefined) => {
  if (!formEl) {
    return
  }
  formEl.validate(async valid => {
    if (!valid) {
      return
    }
    try {
      // 1.æ‰§è¡ŒMasukæŽ¥å£
      const { token, user } = await AuthApi.login({
        email: loginForm.email,
        password: loginForm.password,
      })

      if (user.role !== loginForm.accountType) {
        ElNotification({
          title: 'Jenis pengguna tidak sesuai',
          message: `Akun ini terdaftar sebagai ${user.role}. Silakan pilih jenis pengguna yang sesuai.`,
          type: 'error',
          duration: 4000,
        })
        return
      }
      localStorage.setItem('userCode', loginForm.email)
      userStore.setToken(token)
      userStore.setUserInfo({
        name: user.nama,
        isLoggedIn: true,
        email: user.email,
        role: user.role,
        company_id: user.company_id,
        nama_perusahaan: user.nama_perusahaan,
        user_id: user.user_id,
      })

      // 2.æ·»åŠ åŠ¨æ€è·¯ç”±
      await initDynamicRouter()
      useDictStore().getAllDict()

      // 3.æ¸…ç©º tabsã€keepAlive æ•°æ®
      tabsStore.setTabs([])
      keepAliveStore.setKeepAliveName([])

      // 4.è·³è½¬åˆ° redirect æˆ–é¦–é¡µ
      const hasRedirect = typeof route.query.redirect === 'string' && route.query.redirect.trim() !== ''
      const { path, queryParams } = parseRedirect(route.query)
      const defaultPath = user.role === 'Administrator' ? '/admin/dashboard' : '/nexpro/dashboard'
      const isRouteAvailable = (targetPath: string) =>
        router.resolve(targetPath).matched.some(matchedRoute => matchedRoute.name && matchedRoute.name !== '404')
      const destinationPath =
        hasRedirect && isRouteAvailable(path) ? path : isRouteAvailable(defaultPath) ? defaultPath : '/home'

      await router.replace({
        path: destinationPath,
        query: destinationPath === path && hasRedirect ? queryParams : {},
      })
      ElNotification({
        title: 'NEXPRO',
        message: `${getTimeState()}, ${user.nama}`,
        customClass: 'nexpro-login-notification',
        type: 'success',
        duration: 6000,
      })
    } catch (error) {
      console.error(error)
    }
  })
}

// resetForm
const resetForm = (formEl: FormInstance | undefined) => {
  if (!formEl) {
    return
  }
  formEl.resetFields()
}

onMounted(() => {
  // ç›‘å¬ enter äº‹ä»¶ï¼ˆè°ƒç”¨Masukï¼‰
  document.onkeydown = (e: KeyboardEvent) => {
    if (e.code === 'Enter' || e.code === 'enter' || e.code === 'NumpadEnter') {
      if (loading.value) {
        return
      }
      login(loginFormRef.value)
    }
  }
})

onBeforeUnmount(() => {
  document.onkeydown = null
})
</script>

<style scoped lang="scss">
@use '../index';
.login-guide {
  margin: 0 0 18px;
  font-size: 12px;
  line-height: 1.6;
  color: #ffffff;
  text-shadow: 0 1px 3px rgb(0 0 0 / 75%);
}
.login-guide p {
  margin: 3px 0;
}
.login-guide strong {
  font-weight: 700;
  color: #ffffff;
}
</style>
