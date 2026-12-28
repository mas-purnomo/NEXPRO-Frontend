<template>
  <div class="home">
    <section class="hero">
      <div class="hero-inner">
        <span class="hero-badge">NEXPRO &bull; Sistem Kontrol Proyek</span>
        <h1>Kendalikan Proyek Konstruksi dengan Rapi dan Terukur</h1>
        <p>
          Pantau alur Proyek, RAB, Material Diterima, Opname Lapangan, hingga Dashboard pengendalian dalam satu aplikasi
          yang ringan di desktop maupun ponsel.
        </p>

        <div class="flow-strip" aria-label="Alur kerja NEXPRO">
          <span class="flow-step">1. Proyek</span>
          <span class="flow-arrow">&rarr;</span>
          <span class="flow-step">2. RAB</span>
          <span class="flow-arrow">&rarr;</span>
          <span class="flow-step">3. Material Diterima</span>
          <span class="flow-arrow">&rarr;</span>
          <span class="flow-step">4. Opname</span>
          <span class="flow-arrow">&rarr;</span>
          <span class="flow-step">5. Dashboard</span>
        </div>
      </div>
    </section>

    <section class="content-section">
      <div class="section-header">
        <h2>Fitur Utama Pengendalian Proyek</h2>
        <p>Dirancang agar mudah dibaca di layar ponsel maupun desktop tanpa beban tampilan berlebih.</p>
      </div>

      <div class="feature-grid">
        <article class="feature-card">
          <div class="feature-tag">01</div>
          <h3>Material Diterima</h3>
          <p>Catat pengiriman material, foto surat jalan, dan koordinat lokasi GPS langsung dari lapangan.</p>
        </article>

        <article class="feature-card">
          <div class="feature-tag">02</div>
          <h3>Opname Pekerjaan</h3>
          <p>Rekam hasil pengukuran pekerjaan konstruksi lengkap dengan bukti foto dan referensi transaksi.</p>
        </article>

        <article class="feature-card">
          <div class="feature-tag">03</div>
          <h3>Dashboard Pengendalian</h3>
          <p>Pantau ringkasan Volume RAB, Material Diterima, Opname, dan penghematan material dalam satu layar.</p>
        </article>

        <article class="feature-card">
          <div class="feature-tag">04</div>
          <h3>Laporan PDF Siap Cetak</h3>
          <p>Pratinjau langsung di layar dan ekspor laporan A4 Landscape yang bersih dan bergaris tegas.</p>
        </article>
      </div>

      <div class="benefit-row">
        <div class="benefit-item">
          <strong>Ringan di Ponsel</strong>
          <span>Tanpa gambar latar berat, cepat dibuka pada jaringan seluler proyek.</span>
        </div>
        <div class="benefit-item">
          <strong>Kontras Tinggi</strong>
          <span>Teks tajam di atas kartu bersih agar nyaman dibaca di luar ruangan.</span>
        </div>
        <div class="benefit-item">
          <strong>Light &amp; Dark Siap</strong>
          <span>Otomatis menyesuaikan tema terang maupun gelap bawaan aplikasi.</span>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'Home' })
</script>

<style scoped lang="scss">
@use './index';
</style>
