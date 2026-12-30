<template>
  <section class="signup-choice-page" :style="{ '--signup-background': `url(${signupBackground})` }">
    <header class="page-heading">
      <h2 class="free-title">GRATIS</h2>
      <span class="eyebrow">PENDAFTARAN NEXPRO</span>
      <h1>Pilih Jenis Pendaftaran</h1>
      <p>Pilih jenis akun yang sesuai untuk melanjutkan.</p>
    </header>

    <section class="choice-grid" aria-label="Pilihan jenis pendaftaran">
      <button class="choice-card bos-card" type="button" @click="goTo('/masuk-bos')">
        <img class="choice-avatar" :src="bosAvatar" alt="" />
        <span class="choice-copy">
          <strong>Daftar sebagai Bos</strong>
          <span>Pendaftaran mandiri untuk pemilik perusahaan.</span>
        </span>
        <span class="choice-arrow" aria-hidden="true">›</span>
      </button>

      <button class="choice-card pelaksana-card" type="button" @click="goTo('/daftar-pelaksana')">
        <img class="choice-avatar" :src="pelaksanaAvatar" alt="" />
        <span class="choice-copy">
          <strong>Daftar sebagai Pelaksana</strong>
          <span>Aktivasi akun menggunakan undangan dari Bos.</span>
        </span>
        <span class="choice-arrow" aria-hidden="true">›</span>
      </button>
    </section>

    <p class="login-note">
      Sudah memiliki akun?
      <button type="button" @click="goTo('/login')">Login</button>
    </p>
  </section>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import bosAvatar from '@/assets/branding/Bos.jpg'
import pelaksanaAvatar from '@/assets/branding/Pelaksana.jpg'
import signupBackground from '@/assets/branding/BG-3.jpg'

const router = useRouter()

const goTo = (path: string) => router.push(path)
</script>

<style scoped lang="scss">
.signup-choice-page {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: calc(100vh - 64px);
  padding: 36px 20px 44px;
  color: var(--nexpro-text-primary, var(--el-text-color-primary));
  background-color: var(--el-bg-color-page);
  background-image: none;
}
.page-heading {
  width: 100%;
  max-width: 820px;
  margin-bottom: 24px;
  text-align: center;
  .free-title {
    margin: 0 0 6px;
    font-size: 16px;
    font-weight: 800;
    color: #d46519;
    letter-spacing: 2px;
  }
  .eyebrow {
    font-size: 11px;
    font-weight: 700;
    color: var(--nexpro-text-muted, var(--el-text-color-secondary));
    letter-spacing: 1.4px;
  }
  h1 {
    margin: 8px 0 6px;
    font-size: clamp(22px, 3.5vw, 30px);
    font-weight: 700;
    line-height: 1.25;
    color: var(--nexpro-text-primary, var(--el-text-color-primary));
  }
  p {
    margin: 0;
    font-size: 14px;
    line-height: 1.5;
    color: var(--nexpro-text-secondary, var(--el-text-color-regular));
  }
}
:global(html.dark) .page-heading .free-title {
  color: #f5b963;
}
.choice-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  width: 100%;
  max-width: 820px;
}
.choice-card {
  display: flex;
  gap: 16px;
  align-items: center;
  min-height: 124px;
  padding: 20px;
  color: var(--nexpro-text-primary, var(--el-text-color-primary));
  text-align: left;
  cursor: pointer;
  background: var(--el-bg-color);
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    transform 0.2s ease;
  &:hover,
  &:focus-visible {
    outline: none;
    border-color: #e87524;
    box-shadow: 0 8px 20px rgb(0 0 0 / 8%);
    transform: translateY(-2px);
  }
}
:global(html.dark) .choice-card {
  background: #343434;
  border-color: #505050;
  &:hover,
  &:focus-visible {
    background: #3a3a3a;
    border-color: #e87524;
    box-shadow: 0 8px 20px rgb(0 0 0 / 28%);
  }
}
.choice-avatar {
  flex: 0 0 58px;
  width: 58px;
  height: 58px;
  object-fit: cover;
  border: 1.5px solid #cbd5e1;
  border-radius: 12px;
}
:global(html.dark) .choice-avatar {
  border-color: #505050;
}
.choice-copy {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  strong {
    font-size: 16px;
    line-height: 1.3;
    color: var(--nexpro-text-primary, var(--el-text-color-primary));
  }
  span {
    font-size: 12.5px;
    line-height: 1.45;
    color: var(--nexpro-text-secondary, var(--el-text-color-regular));
  }
}
.choice-arrow {
  flex-shrink: 0;
  font-size: 26px;
  color: var(--nexpro-text-muted, var(--el-text-color-secondary));
}
.login-note {
  margin: 22px 0 0;
  font-size: 13px;
  color: var(--nexpro-text-muted, var(--el-text-color-secondary));
  text-align: center;
  button {
    padding: 0;
    font: inherit;
    font-weight: 700;
    color: #e87524;
    cursor: pointer;
    background: transparent;
    border: 0;
    &:hover {
      text-decoration: underline;
    }
  }
}
:global(html.dark) .login-note button {
  color: #f5b963;
}

@media (width <= 640px) {
  .signup-choice-page {
    justify-content: flex-start;
    padding: 24px 14px 32px;
  }
  .page-heading {
    margin-bottom: 18px;
    p {
      font-size: 13px;
    }
  }
  .choice-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  .choice-card {
    gap: 12px;
    min-height: auto;
    padding: 15px;
  }
  .choice-avatar {
    flex-basis: 50px;
    width: 50px;
    height: 50px;
  }
  .choice-copy strong {
    font-size: 15px;
  }
}
</style>
