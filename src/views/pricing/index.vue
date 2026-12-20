<template>
  <div class="pricing-page">
    <div class="pricing-container">
      <header class="page-header">
        <h2>Pilihan Lisensi NEXPRO</h2>
        <p>Sederhana dalam penggunaan, kuat dalam logika, tepat dalam kebutuhan kontraktor.</p>
      </header>

      <el-row :gutter="24" justify="center">
        <el-col v-for="plan in displayPlans" :key="plan.id" :xs="24" :sm="24" :md="12" :lg="11">
          <el-card class="pricing-card" shadow="hover">
            <div class="plan-heading">
              <div>
                <span class="plan-label">
                  {{ plan.id === 'bos' ? 'LISENSI UTAMA' : 'LISENSI TAMBAHAN' }}
                </span>
                <h3>{{ plan.name }}</h3>
              </div>
              <img
                class="plan-avatar"
                :src="plan.id === 'bos' ? bosAvatar : pelaksanaAvatar"
                :alt="plan.id === 'bos' ? 'Avatar akun Bos profesional' : 'Avatar Pelaksana memakai helm proyek'"
              />
            </div>

            <p class="plan-description">{{ plan.description }}</p>

            <div class="price-options">
              <section class="price-option">
                <span class="price-period">BULANAN</span>
                <strong class="price-value">
                  {{ formatIdr(plan.monthlyPriceIdr) }}
                </strong>
                <span class="price-unit">{{
                  plan.id === 'bos' ? 'per akun Bos per bulan' : 'per lisensi Pelaksana per bulan'
                }}</span>
                <span v-if="plan.monthlyPriceIdr !== null" class="usd-reference">
                  {{ formatUsd(plan.monthlyPriceIdr) }}
                </span>
              </section>

              <section class="price-option annual-option">
                <span class="price-period">TAHUNAN</span>
                <strong class="price-value">
                  {{ formatIdr(plan.annualPriceIdr) }}
                </strong>
                <span class="price-unit">{{
                  plan.id === 'bos' ? 'total per akun Bos per tahun' : 'total per lisensi Pelaksana per tahun'
                }}</span>
                <span v-if="plan.annualPriceIdr !== null" class="annual-equivalent">
                  Setara {{ formatIdr(Math.round(plan.annualPriceIdr / 12)) }} per bulan
                </span>
                <span v-if="plan.annualPriceIdr !== null" class="usd-reference">
                  {{ formatUsd(plan.annualPriceIdr) }}
                </span>
              </section>
            </div>

            <div class="discount-info">
              <template v-if="plan.annualDiscountPercent !== null && plan.annualPriceIdr !== null">
                <span
                  >{{ plan.id === 'bos' ? 'Diskon paket Bos' : 'Diskon per lisensi Pelaksana' }}
                  {{ plan.annualDiscountPercent }}%</span
                >
                <strong>
                  Hemat {{ formatIdr(plan.annualSavingsIdr) }} per tahun{{
                    plan.id === 'pelaksana' ? ' per lisensi' : ''
                  }}
                </strong>
              </template>
              <span v-else>Informasi diskon tahunan belum ditetapkan.</span>
            </div>

            <div class="features-section">
              <h4>Fasilitas Lisensi</h4>
              <ul class="features">
                <li v-for="feature in plan.features" :key="feature">
                  <el-icon><Check /></el-icon>
                  <span>{{ feature }}</span>
                </li>
              </ul>
            </div>

            <el-button
              v-if="plan.id === 'bos'"
              type="primary"
              class="choose-button bos-button"
              @click="handleBosAction"
            >
              {{ isBos ? 'Ajukan Langganan' : 'Daftar sebagai Bos' }}
            </el-button>

            <el-button v-else-if="isBos" type="primary" class="choose-button pelaksana-button" @click="goToBilling">
              Kelola Lisensi Pelaksana
            </el-button>

            <el-button v-else class="choose-button pelaksana-button" disabled> Lisensi melalui akun Bos </el-button>

            <p v-if="plan.id === 'pelaksana'" class="license-note">
              <el-icon><InfoFilled /></el-icon>
              Wajib memiliki langganan Bos yang aktif.
            </p>
          </el-card>
        </el-col>
      </el-row>

      <el-dialog v-model="showSubscriptionForm" title="Ajukan Langganan" width="480px" :close-on-click-modal="false">
        <p class="subscription-intro">
          Pilih siklus, periode mulai, dan mata uang. Invoice akan tersedia di halaman Billing setelah pengajuan.
        </p>
        <el-form label-position="top">
          <el-form-item label="Siklus Langganan">
            <el-select v-model="invoiceForm.billing_cycle" class="w-full">
              <el-option label="Bulanan" value="monthly" />
              <el-option label="Tahunan" value="annual" />
            </el-select>
          </el-form-item>
          <el-form-item label="Bulan Periode">
            <el-select v-model="invoiceForm.period_month" class="w-full">
              <el-option v-for="month in months" :key="month.value" :label="month.label" :value="month.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="Tahun Periode">
            <el-input-number
              v-model="invoiceForm.period_year"
              :min="2000"
              :max="9999"
              :step="1"
              controls-position="right"
              class="w-full"
            />
          </el-form-item>
          <el-form-item label="Mata Uang">
            <el-select v-model="invoiceForm.currency" class="w-full">
              <el-option label="Rupiah (IDR)" value="IDR" />
              <el-option label="US Dollar (USD)" value="USD" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <div class="terms-consent">
              <el-checkbox v-model="termsAccepted" :disabled="!currentTerms">
                Saya menyetujui draf ketentuan layanan NEXPRO versi {{ currentTerms?.version || '—' }}.
              </el-checkbox>
              <el-link type="primary" :underline="false" @click="termsDialog = true"
                >Baca draf Syarat dan Ketentuan</el-link
              >
            </div>
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="showSubscriptionForm = false">Batal</el-button>
          <el-button
            type="primary"
            :loading="creatingInvoice"
            :disabled="!currentTerms || !termsAccepted"
            @click="submitInvoice"
            >Ajukan Langganan</el-button
          >
        </template>
      </el-dialog>

      <el-dialog v-model="termsDialog" title="Syarat dan Ketentuan Layanan NEXPRO" width="620px">
        <el-alert
          v-if="currentTerms?.status === 'draft'"
          title="Dokumen ini masih draf dan dapat disesuaikan sebelum diterbitkan sebagai ketentuan final."
          type="warning"
          :closable="false"
          class="terms-alert"
        />
        <pre class="terms-content">{{ currentTerms?.content || 'Dokumen belum tersedia.' }}</pre>
        <template #footer><el-button type="primary" @click="termsDialog = false">Tutup</el-button></template>
      </el-dialog>

      <footer class="pricing-footer">
        <p>
          Mata uang utama: IDR (Rupiah Indonesia).
          <span v-if="exchangeRateAvailable">
            Kurs referensi: 1 USD = {{ formatIdr(pricingConfig.currency.exchangeRateIdrPerUsd) }}. Diperbarui:
            {{ pricingConfig.currency.exchangeRateUpdatedAt }}.
          </span>
          <span v-else> Referensi USD menunggu konfigurasi kurs. </span>
        </p>
        <p>Harga dan ketentuan lisensi mengikuti konfigurasi resmi NEXPRO.</p>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Check, InfoFilled } from '@element-plus/icons-vue'
import { pricingConfig } from '@/config/pricing'
import bosAvatar from '@/assets/branding/Bos.jpg'
import pelaksanaAvatar from '@/assets/branding/Pelaksana.jpg'
import { useUserStore } from '@/stores/modules/user'
import { BillingAPI, type BillingInvoiceCreateRequest, type BillingTerms } from '@/api/billing'

const router = useRouter()
const userStore = useUserStore()
const showSubscriptionForm = ref(false)
const creatingInvoice = ref(false)
const termsDialog = ref(false)
const termsAccepted = ref(false)
const currentTerms = ref<BillingTerms | null>(null)
const now = new Date()
const invoiceForm = ref<BillingInvoiceCreateRequest>({
  billing_cycle: 'monthly',
  period_month: now.getMonth() + 1,
  period_year: now.getFullYear(),
  currency: 'IDR',
})
const months = [
  { value: 1, label: 'Januari' },
  { value: 2, label: 'Februari' },
  { value: 3, label: 'Maret' },
  { value: 4, label: 'April' },
  { value: 5, label: 'Mei' },
  { value: 6, label: 'Juni' },
  { value: 7, label: 'Juli' },
  { value: 8, label: 'Agustus' },
  { value: 9, label: 'September' },
  { value: 10, label: 'Oktober' },
  { value: 11, label: 'November' },
  { value: 12, label: 'Desember' },
]

const isBos = computed(() => Boolean(userStore.userInfo?.isLoggedIn) && userStore.userInfo?.role === 'Bos')

const exchangeRateAvailable = computed(() => {
  const rate = pricingConfig.currency.exchangeRateIdrPerUsd
  return typeof rate === 'number' && rate > 0
})

const displayPlans = computed(() =>
  pricingConfig.plans.map(plan => {
    const monthly = plan.monthlyPriceIdr
    const discount = plan.annualDiscountPercent

    const validPrice =
      typeof monthly === 'number' && monthly >= 0 && typeof discount === 'number' && discount >= 0 && discount < 100

    const annualPriceIdr = validPrice ? Math.round(monthly * 12 * (1 - discount / 100)) : null

    const annualSavingsIdr = validPrice && annualPriceIdr !== null ? monthly * 12 - annualPriceIdr : null

    return {
      ...plan,
      annualPriceIdr,
      annualSavingsIdr,
    }
  })
)

const formatIdr = (value: number | null) => {
  if (value === null) {
    return 'Belum ditetapkan'
  }

  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value)
}

const formatUsd = (value: number) => {
  const rate = pricingConfig.currency.exchangeRateIdrPerUsd

  if (!rate || rate <= 0) {
    return 'USD: menunggu kurs'
  }

  return `Referensi ${new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value / rate)}`
}

const goToBilling = () => {
  router.push({ name: 'billing' })
}

const submitInvoice = async () => {
  if (creatingInvoice.value) {
    return
  }
  if (!currentTerms.value || !termsAccepted.value) {
    ElMessage.warning('Baca dan setujui draf syarat layanan sebelum mengajukan langganan.')
    return
  }
  creatingInvoice.value = true
  try {
    await BillingAPI.createInvoice({
      ...invoiceForm.value,
      terms_version: currentTerms.value.version,
      terms_content_sha256: currentTerms.value.content_sha256,
    })
    ElMessage.success('Pengajuan langganan berhasil. Invoice tersedia di halaman Billing.')
    showSubscriptionForm.value = false
    router.push({ name: 'billing' })
  } catch (error: unknown) {
    const responseData =
      error && typeof error === 'object' && 'response' in error
        ? (error as { response?: { data?: { message?: string; data?: { invoice_number?: string } } } }).response?.data
        : undefined
    const message =
      responseData?.message ||
      (error instanceof Error && error.message ? error.message : 'Pengajuan langganan gagal diproses.')
    const invoiceNumber = responseData?.data?.invoice_number
    const detail = invoiceNumber ? ` Invoice terkait ${invoiceNumber} sudah ada. Silakan cek halaman Billing.` : ''
    ElMessage.error(`${message}${detail}`)
  } finally {
    creatingInvoice.value = false
  }
}

const handleBosAction = async () => {
  if (isBos.value) {
    termsAccepted.value = false
    currentTerms.value = null
    showSubscriptionForm.value = true
    try {
      currentTerms.value = await BillingAPI.getCurrentTerms()
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : 'Draf syarat layanan gagal dimuat.')
    }
    return
  }

  if (userStore.userInfo?.isLoggedIn) {
    ElMessage.info('Pengelolaan lisensi perusahaan dilakukan melalui akun Bos.')
    return
  }

  router.push({ name: 'masukBos' })
}
</script>

<style scoped lang="scss">
.pricing-page {
  position: relative;
  box-sizing: border-box;
  width: 100%;
  min-height: 100vh;
  padding: 92px 20px 36px;
  background-image: url('@/assets/branding/BG-1.jpg');
  background-repeat: no-repeat;
  background-position: center center;
  background-size: cover;
}
.pricing-container {
  width: 100%;
  max-width: 1180px;
  margin: 0 auto;
}
.subscription-intro {
  margin: 0 0 18px;
  font-size: 13px;
  line-height: 1.6;
  color: #606266;
}
.terms-consent {
  display: flex;
  flex-direction: column;
  gap: 7px;
  align-items: flex-start;
}
.terms-content {
  max-height: 55vh;
  overflow: auto;
  font-family: inherit;
  font-size: 13px;
  line-height: 1.65;
  white-space: pre-wrap;
}
.terms-alert {
  margin-bottom: 12px;
}
.w-full {
  width: 100%;
}
.page-header {
  margin-bottom: 32px;
  text-align: center;
  .brand-name {
    margin-bottom: 12px;
    font-size: 30px;
    font-weight: 800;
    letter-spacing: 1px;
  }
  .brand-nex {
    color: #f59e0b;
  }
  .brand-pro {
    color: #ef4444;
  }
  h2 {
    margin: 0 0 10px;
    font-size: 27px;
    font-weight: 700;
    color: #ffffff;
  }
  p {
    margin: 0;
    font-size: 14px;
    line-height: 1.7;
    color: #d4deea;
  }
}
.pricing-card {
  height: calc(100% - 24px);
  margin-bottom: 24px;
  overflow: hidden;
  color: #ffffff;
  background: rgb(13 31 52 / 94%);
  border: 1px solid rgb(255 255 255 / 25%);
  border-radius: 12px;
  :deep(.el-card__body) {
    padding: 25px;
  }
}
.plan-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  .plan-label {
    font-size: 11px;
    font-weight: 700;
    color: #f5a623;
    letter-spacing: 1.2px;
  }
  h3 {
    margin: 7px 0 0;
    font-size: 25px;
    color: #ffffff;
  }
  .plan-avatar {
    display: flex;
    flex: 0 0 56px;
    width: 56px;
    height: 56px;
    object-fit: cover;
    background: #ffffff;
    border: 2px solid rgb(255 255 255 / 68%);
    border-radius: 50%;
    box-shadow: 0 4px 14px rgb(0 0 0 / 20%);
  }
}
.plan-description {
  min-height: 42px;
  margin: 14px 0 20px;
  font-size: 13px;
  line-height: 1.6;
  color: #c2cfdd;
}
.price-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.price-option {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
  min-height: 132px;
  padding: 15px;
  background: rgb(255 255 255 / 5.5%);
  border: 1px solid rgb(255 255 255 / 16%);
  border-radius: 9px;
  &.annual-option {
    background: rgb(245 166 35 / 8%);
    border-color: rgb(245 166 35 / 55%);
  }
  .price-period {
    margin-bottom: 10px;
    font-size: 11px;
    font-weight: 700;
    color: #f5a623;
    letter-spacing: 1px;
  }
  .price-value {
    font-size: 19px;
    line-height: 1.5;
    color: #ffffff;
    overflow-wrap: anywhere;
  }
  .price-unit,
  .annual-equivalent,
  .usd-reference {
    margin-top: 5px;
    font-size: 11px;
    line-height: 1.5;
    color: #b9c8d8;
  }
}
.discount-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  justify-content: center;
  min-height: 42px;
  margin: 13px 0 22px;
  font-size: 12px;
  color: #f5c56c;
  strong {
    font-size: 13px;
  }
}
.features-section {
  h4 {
    margin: 0 0 14px;
    font-size: 15px;
    color: #ffffff;
  }
}
.features {
  min-height: 210px;
  padding: 0;
  margin: 0;
  list-style: none;
  li {
    display: flex;
    gap: 9px;
    align-items: flex-start;
    margin-bottom: 11px;
    font-size: 12px;
    line-height: 1.55;
    color: #d4deea;
    .el-icon {
      flex-shrink: 0;
      margin-top: 2px;
      font-size: 15px;
      color: #67c995;
    }
  }
}
.choose-button {
  width: 100%;
  height: 42px;
  margin-top: 12px;
  font-weight: 700;
}
.bos-button {
  --el-button-bg-color: #e58b20;
  --el-button-border-color: #e58b20;
  --el-button-hover-bg-color: #f0a33c;
  --el-button-hover-border-color: #f0a33c;
  --el-button-text-color: #172b42;
}
.pelaksana-button {
  --el-button-bg-color: #243d58;
  --el-button-border-color: #526a82;
  --el-button-text-color: #ffffff;
}
.license-note {
  display: flex;
  gap: 6px;
  align-items: center;
  justify-content: center;
  margin: 12px 0 0;
  font-size: 11px;
  color: #f5c56c;
}
.pricing-footer {
  margin: 5px auto 0;
  font-size: 11px;
  line-height: 1.7;
  color: #c3d0df;
  text-align: center;
  p {
    margin: 4px 0;
  }
}

@media (width <= 600px) {
  .pricing-page {
    padding: 82px 12px 25px;
  }
  .page-header h2 {
    font-size: 22px;
  }
  .pricing-card :deep(.el-card__body) {
    padding: 19px;
  }
  .price-option {
    padding: 11px;
    .price-value {
      font-size: 16px;
    }
  }
  .features {
    min-height: auto;
  }
}
</style>
