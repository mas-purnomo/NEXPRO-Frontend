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

      <el-dialog
        v-model="showSubscriptionForm"
        title="Ajukan Langganan"
        width="min(480px, calc(100vw - 24px))"
        :close-on-click-modal="false"
      >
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

      <el-dialog
        v-model="termsDialog"
        title="Syarat dan Ketentuan Layanan NEXPRO"
        width="min(620px, calc(100vw - 24px))"
      >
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
  box-sizing: border-box;
  width: 100%;
  min-height: calc(100vh - 64px);
  padding: 20px 16px 24px;
  color: var(--nexpro-text-primary, var(--el-text-color-primary));
  background-color: var(--el-bg-color-page);
  background-image: none;
}
.pricing-container {
  width: 100%;
  max-width: 1080px;
  margin: 0 auto;
}
.subscription-intro {
  margin: 0 0 14px;
  font-size: 13px;
  line-height: 1.5;
  color: var(--nexpro-text-muted, var(--el-text-color-secondary));
}
.terms-consent {
  display: flex;
  flex-direction: column;
  gap: 6px;
  align-items: flex-start;
}
.terms-content {
  max-height: 55vh;
  overflow: auto;
  font-family: inherit;
  font-size: 13px;
  line-height: 1.6;
  color: var(--nexpro-text-primary, var(--el-text-color-primary));
  white-space: pre-wrap;
}
.terms-alert {
  margin-bottom: 12px;
}
.w-full {
  width: 100%;
}
.page-header {
  margin-bottom: 14px;
  text-align: center;
  h2 {
    margin: 0 0 4px;
    font-size: 22px;
    font-weight: 700;
    line-height: 1.25;
    color: var(--nexpro-text-primary, var(--el-text-color-primary));
  }
  p {
    margin: 0;
    font-size: 12.5px;
    line-height: 1.45;
    color: var(--nexpro-text-secondary, var(--el-text-color-regular));
  }
}
.pricing-card {
  display: flex;
  flex-direction: column;
  height: calc(100% - 14px);
  margin-bottom: 14px;
  overflow: hidden;
  color: var(--nexpro-text-primary, var(--el-text-color-primary));
  background: var(--el-bg-color);
  border: 1px solid #cbd5e1 !important;
  border-top: 3px solid #e87524 !important;
  border-radius: 8px;
  :deep(.el-card__body) {
    display: flex;
    flex: 1;
    flex-direction: column;
    padding: 16px 18px;
  }
}
:global(html.dark) .pricing-card {
  border: 1px solid #505050 !important;
  border-top: 1px solid #505050 !important;
}
:global(html.dark) .price-option.annual-option {
  background: rgb(255 255 255 / 4%);
  border-color: #6b7280;
}
:global(html.dark) .discount-info {
  background: rgb(255 255 255 / 4%);
  border-color: #505050;
}
.plan-heading {
  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: space-between;
  > div {
    flex: 1;
    min-width: 0;
  }
  .plan-label {
    display: block;
    font-size: 10.5px;
    font-weight: 700;
    line-height: 1.2;
    color: #d46519;
    letter-spacing: 0.9px;
  }
  h3 {
    margin: 3px 0 0;
    font-size: 20px;
    font-weight: 700;
    line-height: 1.2;
    color: var(--nexpro-text-primary, var(--el-text-color-primary));
    overflow-wrap: break-word;
  }
  .plan-avatar {
    flex: 0 0 46px;
    width: 46px;
    height: 46px;
    object-fit: cover;
    background: #ffffff;
    border: 1.5px solid #cbd5e1;
    border-radius: 50%;
  }
}
:global(html.dark) .plan-heading .plan-avatar {
  border-color: #5a5a5a;
}
.plan-description {
  margin: 8px 0 10px;
  font-size: 12px;
  line-height: 1.4;
  color: var(--nexpro-text-secondary, var(--el-text-color-regular));
}
.price-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.price-option {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
  padding: 9px 11px;
  background: var(--el-fill-color-light);
  border: 1px solid #cbd5e1;
  border-radius: 7px;
  &.annual-option {
    background: rgb(232 117 36 / 7%);
    border-color: #e87524;
  }
  .price-period {
    margin-bottom: 3px;
    font-size: 10px;
    font-weight: 700;
    line-height: 1.2;
    color: #d46519;
    letter-spacing: 0.7px;
  }
  .price-value {
    font-size: 16px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    line-height: 1.25;
    color: var(--nexpro-text-primary, var(--el-text-color-primary));
    overflow-wrap: break-word;
  }
  .price-unit,
  .annual-equivalent,
  .usd-reference {
    margin-top: 2px;
    font-size: 10.5px;
    line-height: 1.3;
    color: var(--nexpro-text-muted, var(--el-text-color-secondary));
  }
}
:global(html.dark) .price-option:not(.annual-option) {
  border-color: #5a5a5a;
}
.discount-info {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 10px;
  align-items: center;
  justify-content: space-between;
  padding: 6px 10px;
  margin: 8px 0 10px;
  font-size: 11px;
  line-height: 1.3;
  color: #b45309;
  background: rgb(232 117 36 / 8%);
  border: 1px solid rgb(232 117 36 / 28%);
  border-radius: 6px;
  strong {
    font-size: 11.5px;
    font-weight: 700;
  }
}
:global(html.dark) .discount-info,
:global(html.dark) .plan-heading .plan-label,
:global(html.dark) .price-option .price-period {
  color: #f5b963;
}
.features-section {
  flex: 1;
  h4 {
    margin: 0 0 6px;
    font-size: 12.5px;
    font-weight: 700;
    color: var(--nexpro-text-primary, var(--el-text-color-primary));
  }
}
.features {
  padding: 0;
  margin: 0;
  list-style: none;
  li {
    display: flex;
    gap: 6px;
    align-items: flex-start;
    margin-bottom: 4.5px;
    font-size: 11.5px;
    line-height: 1.35;
    color: var(--nexpro-text-secondary, var(--el-text-color-regular));
    .el-icon {
      flex-shrink: 0;
      margin-top: 2px;
      font-size: 13px;
      color: #16a34a;
    }
  }
}
:global(html.dark) .features li .el-icon {
  color: #67c995;
}
.choose-button {
  width: 100%;
  height: 38px;
  margin-top: 10px;
  font-size: 13px;
  font-weight: 700;
  border-radius: 6px;
}
.bos-button {
  --el-button-bg-color: #e87524;
  --el-button-border-color: #e87524;
  --el-button-hover-bg-color: #d46519;
  --el-button-hover-border-color: #d46519;
  --el-button-text-color: #ffffff;
}
.pelaksana-button {
  --el-button-bg-color: var(--el-fill-color-light);
  --el-button-border-color: #cbd5e1;
  --el-button-text-color: var(--nexpro-text-primary, var(--el-text-color-primary));
}
:global(html.dark) .pelaksana-button {
  --el-button-border-color: #5a5a5a;
}
.license-note {
  display: flex;
  gap: 5px;
  align-items: center;
  justify-content: center;
  margin: 6px 0 0;
  font-size: 10.5px;
  line-height: 1.3;
  color: var(--nexpro-text-muted, var(--el-text-color-secondary));
}
.pricing-footer {
  margin: 2px auto 0;
  font-size: 10.5px;
  line-height: 1.45;
  color: var(--nexpro-text-muted, var(--el-text-color-secondary));
  text-align: center;
  p {
    margin: 2px 0;
  }
}

@media (width <= 600px) {
  .pricing-page {
    padding: 12px 10px 18px;
  }
  .page-header {
    margin-bottom: 10px;
    h2 {
      font-size: 19px;
    }
    p {
      font-size: 11.5px;
    }
  }
  .pricing-card {
    height: auto;
    margin-bottom: 12px;
    :deep(.el-card__body) {
      padding: 12px 13px;
    }
  }
  .plan-heading {
    gap: 8px;
    h3 {
      font-size: 18px;
    }
    .plan-avatar {
      flex: 0 0 40px;
      width: 40px;
      height: 40px;
    }
  }
  .plan-description {
    margin: 6px 0 8px;
    font-size: 11.5px;
    line-height: 1.35;
  }
  .price-options {
    gap: 6px;
  }
  .price-option {
    padding: 8px 9px;
    .price-value {
      font-size: 14px;
    }
    .price-unit,
    .annual-equivalent,
    .usd-reference {
      font-size: 10px;
    }
  }
  .discount-info {
    padding: 5px 8px;
    margin: 7px 0 8px;
    font-size: 10.5px;
    strong {
      font-size: 11px;
    }
  }
  .features-section h4 {
    margin-bottom: 5px;
    font-size: 12px;
  }
  .features li {
    margin-bottom: 4px;
    font-size: 11px;
    line-height: 1.32;
  }
  .choose-button {
    height: 36px;
    margin-top: 8px;
    font-size: 12.5px;
  }
}
</style>
