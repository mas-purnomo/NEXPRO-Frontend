<template>
  <div class="login-container flex justify-center items-center">
    <div class="login-box">
      <switch-dark class="dark" />
      <div class="login-left">
        <img class="login-left-img" src="@/assets/images/login_left.png" alt="login" />
      </div>
      <div class="login-form">
        <div class="login-logo">
          <img class="login-icon" src="@/assets/branding/Logo Nexpro.png" alt="NEXPRO" />
        </div>
        <login-form />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'Login' })
import LoginForm from './components/LoginForm.vue'
import SwitchDark from '@/components/SwitchDark/index.vue'
</script>

<style scoped lang="scss">
@use './index';
</style>
