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
  width: 100%;
  min-height: 100vh;
  padding: 128px 24px 64px;
  background-image: linear-gradient(rgb(5 14 30 / 48%), rgb(5 14 30 / 48%)), var(--signup-background);
  background-repeat: no-repeat;
  background-position: center;
  background-size: cover;
}
.page-heading {
  margin-bottom: 32px;
  text-align: center;
  .free-title {
    margin: 0 0 8px;
    font-size: 20px;
    font-weight: 800;
    color: #f5a623;
    letter-spacing: 2px;
  }
  .eyebrow {
    font-size: 12px;
    font-weight: 700;
    color: #e87924;
    letter-spacing: 1.5px;
  }
  h1 {
    margin: 10px 0 8px;
    font-size: clamp(25px, 4vw, 34px);
    color: #ffffff;
  }
  p {
    margin: 0;
    font-size: 15px;
    color: #e2e8f0;
  }
}
.choice-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}
.choice-card {
  display: flex;
  gap: 18px;
  align-items: center;
  min-height: 150px;
  padding: 24px;
  color: #ffffff;
  text-align: left;
  cursor: pointer;
  background: rgb(255 255 255 / 8%);
  border: 1px solid rgb(255 255 255 / 36%);
  border-radius: 14px;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    transform 0.2s ease;
  &:hover,
  &:focus-visible {
    outline: none;
    background: rgb(255 255 255 / 16%);
    border-color: rgb(255 255 255 / 72%);
    box-shadow: 0 12px 28px rgb(0 0 0 / 20%);
    transform: translateY(-2px);
  }
}
.choice-avatar {
  flex: 0 0 68px;
  width: 68px;
  height: 68px;
  object-fit: cover;
  border-radius: 14px;
}
.choice-copy {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  strong {
    font-size: 17px;
    color: #ffffff;
  }
  span {
    font-size: 13px;
    line-height: 1.55;
    color: #ffffff;
  }
}
.choice-arrow {
  font-size: 30px;
  color: #ffffff;
}
.login-note {
  margin: 28px 0 0;
  color: #64748b;
  text-align: center;
  button {
    padding: 0;
    font: inherit;
    font-weight: 700;
    color: #d96b1c;
    cursor: pointer;
    background: transparent;
    border: 0;
  }
}

@media (width <= 640px) {
  .signup-choice-page {
    width: 100%;
    min-height: 100vh;
    padding: 112px 16px 36px;
    margin: 0;
  }
  .choice-grid {
    grid-template-columns: 1fr;
    gap: 14px;
  }
  .choice-card {
    gap: 14px;
    min-height: 120px;
    padding: 18px;
  }
  .choice-avatar {
    flex-basis: 58px;
    width: 58px;
    height: 58px;
  }
}
</style>
