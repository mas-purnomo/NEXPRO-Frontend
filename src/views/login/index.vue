<template>
  <div
    class="login-container flex justify-center items-center"
    :class="{ 'is-pelaksana-login': selectedAccountType === 'Pelaksana' }"
  >
    <div class="login-box">
      <switch-dark class="dark" />

      <div class="login-form">
        <div class="login-logo">
          <img class="login-icon" src="@/assets/branding/Logo Nexpro.png" alt="NEXPRO" />
        </div>
        <login-form @account-type-change="selectedAccountType = $event" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'Login' })
import { ref } from 'vue'
import LoginForm from './components/LoginForm.vue'
import SwitchDark from '@/components/SwitchDark/index.vue'

const selectedAccountType = ref('')
</script>

<style scoped lang="scss">
@use './index';
</style>
