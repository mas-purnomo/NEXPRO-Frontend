<template>
  <div class="admin-workspace">
    <header class="page-heading">
      <div>
        <h1>{{ pageTitle }}</h1>
        <p>{{ pageDescription }}</p>
      </div>
      <el-button v-if="isInvoicePage && companyFilter" @click="router.push('/admin/pelanggan')">
        Kembali ke Pelanggan
      </el-button>
    </header>

    <template v-if="page === 'dashboard'">
      <el-row :gutter="16" class="summary-grid">
        <el-col v-for="card in dashboardCards" :key="card.title" :xs="24" :sm="12" :lg="8">
          <el-card class="summary-card" shadow="hover" @click="router.push(card.to)">
            <span>{{ card.title }}</span>
            <strong>{{ card.value }}</strong>
            <small>{{ card.note }}</small>
          </el-card>
        </el-col>
      </el-row>
      <el-card class="next-steps">
        <template #header>Area kerja administrator</template>
        <div class="shortcut-list">
          <el-button @click="router.push('/admin/pelanggan')">Manajemen Pelanggan</el-button>
          <el-button @click="router.push('/admin/billing/permintaan')">Tinjau Permintaan Langganan</el-button>
          <el-button @click="router.push('/admin/billing/subscription')">Lihat Subscription</el-button>
          <el-button @click="router.push('/admin/billing/invoice')">Manajemen Invoice</el-button>
          <el-button @click="router.push('/admin/komisi/rekap')">Rekap Komisi</el-button>
        </div>
      </el-card>
    </template>

    <el-card v-else-if="page === 'customers'" shadow="never">
      <el-table v-loading="loading" :data="customers" empty-text="Belum ada pelanggan">
        <el-table-column prop="company_name" label="Perusahaan" min-width="180" />
        <el-table-column label="Akun Bos" min-width="200">
          <template #default="scope"
            >{{ scope.row.bos.name }}<br /><small>{{ scope.row.bos.email }}</small></template
          >
        </el-table-column>
        <el-table-column label="Status Langganan" min-width="160">
          <template #default="scope"
            ><el-tag :type="subscriptionTag(scope.row.subscription_status)">{{
              statusLabel(scope.row.subscription_status)
            }}</el-tag></template
          >
        </el-table-column>
        <el-table-column prop="invoice_count" label="Invoice" width="100" />
        <el-table-column label="Pendapatan Lunas" min-width="165">
          <template #default="scope">{{ formatIdr(scope.row.paid_revenue_idr) }}</template>
        </el-table-column>
        <el-table-column label="Aksi" width="140" fixed="right">
          <template #default="scope">
            <el-button
              link
              type="primary"
              @click="router.push({ path: '/admin/billing/invoice', query: { company_id: scope.row.company_id } })"
              >Lihat Invoice</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card v-else-if="page === 'requests'" shadow="never">
      <el-alert
        title="Invoice belum lunas ditampilkan sebagai permintaan yang menunggu tindak lanjut pembayaran."
        type="info"
        :closable="false"
        class="table-note"
      />
      <el-table v-loading="loading" :data="requests" empty-text="Tidak ada permintaan menunggu">
        <el-table-column prop="invoice_number" label="No. Invoice" min-width="190" />
        <el-table-column prop="company_name" label="Perusahaan" min-width="170" />
        <el-table-column prop="bos_name" label="Bos" min-width="140" />
        <el-table-column label="Periode" min-width="160">
          <template #default="scope">{{ formatPeriod(scope.row as AdminInvoice) }}</template>
        </el-table-column>
        <el-table-column label="Jumlah" min-width="145">
          <template #default="scope">{{ formatInvoice(scope.row as AdminInvoice) }}</template>
        </el-table-column>
        <el-table-column label="Status Pembayaran" min-width="160">
          <template #default="scope"
            ><el-tag :type="paymentTag(scope.row.latest_payment_status)">{{
              statusLabel(scope.row.latest_payment_status || scope.row.status)
            }}</el-tag></template
          >
        </el-table-column>
        <el-table-column label="Aksi" width="230" fixed="right">
          <template #default="scope">
            <el-button link type="primary" @click="openVerification(scope.row as AdminInvoice, 'verified')"
              >Verifikasi</el-button
            >
            <el-button link type="danger" @click="openVerification(scope.row as AdminInvoice, 'rejected')"
              >Tolak</el-button
            >
            <el-button
              link
              @click="router.push({ path: '/admin/billing/invoice', query: { company_id: scope.row.company_id } })"
              >Detail</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card v-else-if="page === 'subscriptions'" shadow="never">
      <el-table v-loading="loading" :data="subscriptions" empty-text="Belum ada subscription">
        <el-table-column prop="company_name" label="Perusahaan" min-width="170" />
        <el-table-column label="Akun Bos" min-width="190">
          <template #default="scope"
            >{{ scope.row.bos_name }}<br /><small>{{ scope.row.bos_email }}</small></template
          >
        </el-table-column>
        <el-table-column label="Siklus" width="120">
          <template #default="scope">{{ scope.row.billing_cycle === 'annual' ? 'Tahunan' : 'Bulanan' }}</template>
        </el-table-column>
        <el-table-column label="Kuota Pelaksana" width="145" prop="pelaksana_quota" />
        <el-table-column label="Mulai" min-width="130"
          ><template #default="scope">{{ formatDate(scope.row.started_at) }}</template></el-table-column
        >
        <el-table-column label="Berakhir" min-width="130"
          ><template #default="scope">{{ formatDate(scope.row.expires_at) }}</template></el-table-column
        >
        <el-table-column label="Status" width="140"
          ><template #default="scope"
            ><el-tag :type="subscriptionTag(scope.row.status)">{{ statusLabel(scope.row.status) }}</el-tag></template
          ></el-table-column
        >
      </el-table>
    </el-card>

    <el-card v-else-if="isInvoicePage" shadow="never">
      <el-table v-loading="loading" :data="filteredInvoices" empty-text="Belum ada invoice">
        <el-table-column prop="invoice_number" label="No. Invoice" min-width="190" />
        <el-table-column prop="company_name" label="Perusahaan" min-width="170" />
        <el-table-column prop="bos_name" label="Bos" min-width="140" />
        <el-table-column label="Periode" min-width="155"
          ><template #default="scope">{{ formatPeriod(scope.row as AdminInvoice) }}</template></el-table-column
        >
        <el-table-column label="Jumlah" min-width="145"
          ><template #default="scope">{{ formatInvoice(scope.row as AdminInvoice) }}</template></el-table-column
        >
        <el-table-column label="Invoice" width="130"
          ><template #default="scope"
            ><el-tag :type="invoiceTag(scope.row.status)">{{ statusLabel(scope.row.status) }}</el-tag></template
          ></el-table-column
        >
        <el-table-column label="Pembayaran" width="145"
          ><template #default="scope"
            ><el-tag :type="paymentTag(scope.row.latest_payment_status)">{{
              statusLabel(scope.row.latest_payment_status || 'Belum dilaporkan')
            }}</el-tag></template
          ></el-table-column
        >
        <el-table-column label="Aksi" width="140" fixed="right">
          <template #default="scope"
            ><el-button
              v-if="['unpaid', 'overdue'].includes(scope.row.status)"
              link
              type="primary"
              @click="openVerification(scope.row as AdminInvoice, 'verified')"
              >Verifikasi</el-button
            ><span v-else>—</span></template
          >
        </el-table-column>
      </el-table>
    </el-card>

    <template v-else-if="page === 'commission'">
      <el-card class="commission-settings" shadow="never">
        <div class="rate-row">
          <div>
            <strong>Persentase komisi</strong>
            <p>
              Fee admin dihitung dari total tagihan lunas pelanggan (nilai dasar IDR). Tarif awal 20%; perubahan yang
              disimpan berlaku untuk periode tagihan bulan berikutnya dan tidak mengubah invoice yang sudah terbit.
            </p>
          </div>
          <el-input-number
            v-model="commissionRate"
            :min="0"
            :max="100"
            :precision="2"
            :step="0.5"
            controls-position="right"
          />
          <el-button
            type="primary"
            :loading="savingRate"
            :disabled="commissionRate === null"
            @click="saveCommissionRate"
            >Jadwalkan Tarif Berikutnya</el-button
          >
        </div>
      </el-card>
      <el-row :gutter="16" class="summary-grid">
        <el-col :xs="24" :sm="12"
          ><el-card class="summary-card" shadow="never"
            ><span>Total Pendapatan Lunas</span
            ><strong>{{ formatIdr(commission?.paid_revenue_idr || 0) }}</strong></el-card
          ></el-col
        >
        <el-col :xs="24" :sm="12"
          ><el-card class="summary-card" shadow="never"
            ><span>Total Komisi</span
            ><strong>{{
              commission?.commission_total_idr === null || commission?.commission_total_idr === undefined
                ? 'Atur persentase untuk menghitung'
                : formatIdr(commission.commission_total_idr)
            }}</strong></el-card
          ></el-col
        >
      </el-row>
      <el-card shadow="never">
        <template #header>Rekap per Pelanggan</template>
        <el-table v-loading="loading" :data="commission?.customers || []" empty-text="Belum ada invoice lunas">
          <el-table-column prop="company_name" label="Pelanggan" min-width="220" />
          <el-table-column prop="paid_invoice_count" label="Invoice Lunas" width="135" />
          <el-table-column label="Pendapatan" min-width="180"
            ><template #default="scope">{{ formatIdr(scope.row.paid_revenue_idr) }}</template></el-table-column
          >
          <el-table-column label="Komisi" min-width="180"
            ><template #default="scope">{{
              commission?.commission_rate_percent === null || commission?.commission_rate_percent === undefined
                ? 'Belum dihitung'
                : formatIdr(scope.row.commission_amount_idr)
            }}</template></el-table-column
          >
        </el-table>
      </el-card>
    </template>

    <el-dialog
      v-model="verificationDialog"
      :title="verificationDecision === 'verified' ? 'Verifikasi Pembayaran' : 'Tolak Pembayaran'"
      width="500px"
      :close-on-click-modal="false"
    >
      <p v-if="selectedInvoice" class="dialog-invoice">
        {{ selectedInvoice.invoice_number }} · {{ selectedInvoice.company_name }} · {{ formatInvoice(selectedInvoice) }}
      </p>
      <el-form label-position="top">
        <el-form-item label="Metode Pembayaran">
          <el-select v-model="verificationForm.payment_method" class="w-full"
            ><el-option label="Transfer bank" value="Transfer bank" /><el-option
              label="Tunai"
              value="Tunai" /><el-option label="Lainnya" value="Lainnya"
          /></el-select>
        </el-form-item>
        <el-form-item label="Referensi / bukti yang diperiksa" required>
          <el-input
            v-model="verificationForm.payment_reference"
            maxlength="160"
            placeholder="Nomor referensi atau catatan bukti pembayaran"
          />
        </el-form-item>
        <el-form-item label="Catatan (opsional)"
          ><el-input v-model="verificationForm.notes" type="textarea" :rows="3" maxlength="500"
        /></el-form-item>
      </el-form>
      <el-alert
        v-if="verificationDecision === 'verified'"
        title="Konfirmasi hanya setelah pembayaran penuh sudah dicocokkan. Subscription akan langsung diaktifkan."
        type="warning"
        :closable="false"
      />
      <template #footer>
        <el-button @click="verificationDialog = false">Batal</el-button>
        <el-button
          :type="verificationDecision === 'verified' ? 'primary' : 'danger'"
          :loading="savingVerification"
          @click="submitVerification"
          >{{ verificationDecision === 'verified' ? 'Konfirmasi Lunas & Aktifkan' : 'Tolak Pembayaran' }}</el-button
        >
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  AdminBillingAPI,
  type AdminCommissionSummary,
  type AdminCustomer,
  type AdminInvoice,
  type AdminSubscription,
  type AdminSummary,
} from '@/api/adminBilling'

type AdminPage = 'dashboard' | 'customers' | 'requests' | 'subscriptions' | 'invoices' | 'commission'
const route = useRoute()
const router = useRouter()
const page = computed<AdminPage>(() => {
  const path = route.path
  if (path === '/admin/pelanggan') {
    return 'customers'
  }
  if (path === '/admin/billing/permintaan') {
    return 'requests'
  }
  if (path === '/admin/billing/subscription') {
    return 'subscriptions'
  }
  if (path === '/admin/billing/invoice') {
    return 'invoices'
  }
  if (path === '/admin/komisi/rekap') {
    return 'commission'
  }
  return 'dashboard'
})
const titles: Record<AdminPage, string> = {
  dashboard: 'Dashboard Administrator',
  customers: 'Manajemen Pelanggan',
  requests: 'Permintaan Langganan',
  subscriptions: 'Subscription',
  invoices: 'Manajemen Invoice',
  commission: 'Rekap Komisi',
}
const descriptions: Record<AdminPage, string> = {
  dashboard: 'Ringkasan pelanggan, tagihan, subscription, dan komisi.',
  customers: 'Pelanggan, akun Bos, langganan, dan pendapatan invoice lunas.',
  requests: 'Tinjau invoice yang menunggu pembayaran dan catat keputusan verifikasi.',
  subscriptions: 'Riwayat subscription yang aktif setelah pembayaran terverifikasi.',
  invoices: 'Daftar invoice dan status pembayaran untuk setiap pelanggan.',
  commission: 'Rekap komisi berdasarkan persentase dari pendapatan invoice lunas.',
}
const pageTitle = computed(() => titles[page.value])
const pageDescription = computed(() => descriptions[page.value])
const isInvoicePage = computed(() => page.value === 'invoices')
const companyFilter = computed(() => String(route.query.company_id || ''))
const loading = ref(false)
const savingRate = ref(false)
const savingVerification = ref(false)
const summary = ref<AdminSummary | null>(null)
const customers = ref<AdminCustomer[]>([])
const requests = ref<AdminInvoice[]>([])
const subscriptions = ref<AdminSubscription[]>([])
const invoices = ref<AdminInvoice[]>([])
const commission = ref<AdminCommissionSummary | null>(null)
const commissionRate = ref<number | null>(null)
const verificationDialog = ref(false)
const verificationDecision = ref<'verified' | 'rejected'>('verified')
const selectedInvoice = ref<AdminInvoice | null>(null)
const verificationForm = reactive({ payment_method: 'Transfer bank', payment_reference: '', notes: '' })

const dashboardCards = computed(() => [
  { title: 'Pelanggan', value: summary.value?.customer_count ?? 0, note: 'Akun Bos aktif', to: '/admin/pelanggan' },
  {
    title: 'Permintaan Menunggu',
    value: summary.value?.pending_request_count ?? 0,
    note: 'Invoice belum lunas',
    to: '/admin/billing/permintaan',
  },
  {
    title: 'Subscription Aktif',
    value: summary.value?.active_subscription_count ?? 0,
    note: 'Pembayaran sudah diverifikasi',
    to: '/admin/billing/subscription',
  },
  {
    title: 'Invoice Belum Lunas',
    value: summary.value?.unpaid_invoice_count ?? 0,
    note: 'Perlu tindak lanjut',
    to: '/admin/billing/invoice',
  },
  {
    title: 'Pendapatan Lunas',
    value: formatIdr(summary.value?.paid_revenue_idr ?? 0),
    note: 'Akumulasi nilai dasar IDR',
    to: '/admin/billing/invoice',
  },
  {
    title: 'Komisi',
    value:
      summary.value?.commission_total_idr === null || summary.value?.commission_total_idr === undefined
        ? 'Atur persentase'
        : formatIdr(summary.value.commission_total_idr),
    note:
      summary.value?.commission_rate_percent == null
        ? 'Persentase belum disetel'
        : `${summary.value.commission_rate_percent}% dari pendapatan lunas`,
    to: '/admin/komisi/rekap',
  },
])
const filteredInvoices = computed(() =>
  companyFilter.value
    ? invoices.value.filter(invoice => String(invoice.company_id) === companyFilter.value)
    : invoices.value
)

const formatIdr = (value: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value || 0)
const formatDate = (value: string | null) =>
  value ? new Date(value).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'
const formatPeriod = (invoice: AdminInvoice) =>
  invoice.period_month && invoice.period_year
    ? `${new Date(invoice.period_year, invoice.period_month - 1).toLocaleDateString('id-ID', { month: 'long' })} ${invoice.period_year} · ${invoice.billing_cycle === 'annual' ? 'Tahunan' : 'Bulanan'}`
    : 'Periode tidak tersedia'
const formatInvoice = (invoice: AdminInvoice) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: invoice.currency,
    minimumFractionDigits: invoice.currency_minor_unit || 0,
    maximumFractionDigits: invoice.currency_minor_unit || 0,
  }).format(invoice.total_amount / 10 ** (invoice.currency_minor_unit || 0))
const statusLabel = (status: string | null) => {
  const labels: Record<string, string> = {
    active: 'Aktif',
    pending_payment: 'Menunggu Pembayaran',
    unpaid: 'Belum Lunas',
    overdue: 'Jatuh Tempo',
    paid: 'Lunas',
    expired: 'Kedaluwarsa',
    cancelled: 'Dibatalkan',
    suspended: 'Ditangguhkan',
    verified: 'Terverifikasi',
    rejected: 'Ditolak',
  }
  return status ? labels[status] || status : 'Belum dilaporkan'
}
const subscriptionTag = (status: string | null): 'success' | 'warning' | 'danger' | 'info' =>
  status === 'active' ? 'success' : status === 'pending_payment' ? 'warning' : status ? 'info' : 'danger'
const invoiceTag = (status: string): 'success' | 'warning' | 'danger' | 'info' =>
  status === 'paid'
    ? 'success'
    : ['unpaid', 'draft'].includes(status)
      ? 'warning'
      : status === 'overdue'
        ? 'danger'
        : 'info'
const paymentTag = (status: string | null): 'success' | 'warning' | 'danger' | 'info' =>
  status === 'verified' ? 'success' : status === 'pending' ? 'warning' : status === 'rejected' ? 'danger' : 'info'

const loadPage = async () => {
  loading.value = true
  try {
    switch (page.value) {
      case 'dashboard':
        summary.value = (await AdminBillingAPI.dashboard()).summary
        break
      case 'customers':
        customers.value = (await AdminBillingAPI.customers()).customers
        break
      case 'requests':
        requests.value = (await AdminBillingAPI.requests()).requests
        break
      case 'subscriptions':
        subscriptions.value = (await AdminBillingAPI.subscriptions()).subscriptions
        break
      case 'invoices':
        invoices.value = (await AdminBillingAPI.invoices()).invoices
        break
      case 'commission':
        commission.value = await AdminBillingAPI.commission()
        commissionRate.value = commission.value.scheduled_rate_percent ?? commission.value.commission_rate_percent
        break
    }
  } catch (error: unknown) {
    ElMessage.error(error instanceof Error ? error.message : 'Data administrator gagal dimuat.')
  } finally {
    loading.value = false
  }
}
watch(() => [route.path, route.query.company_id], loadPage, { immediate: true })

const openVerification = (invoice: AdminInvoice, decision: 'verified' | 'rejected') => {
  selectedInvoice.value = invoice
  verificationDecision.value = decision
  verificationForm.payment_method = 'Transfer bank'
  verificationForm.payment_reference = invoice.payment_reference || ''
  verificationForm.notes = ''
  verificationDialog.value = true
}
const submitVerification = async () => {
  if (!selectedInvoice.value || !verificationForm.payment_reference.trim() || savingVerification.value) {
    if (!verificationForm.payment_reference.trim()) {
      ElMessage.warning('Referensi atau keterangan bukti pembayaran wajib diisi.')
    }
    return
  }
  savingVerification.value = true
  try {
    const result = await AdminBillingAPI.verifyInvoice(selectedInvoice.value.id, {
      decision: verificationDecision.value,
      payment_method: verificationForm.payment_method,
      payment_reference: verificationForm.payment_reference.trim(),
      notes: verificationForm.notes.trim() || undefined,
    })
    ElMessage.success(
      verificationDecision.value === 'verified'
        ? `Invoice ${result.invoice_number} lunas; subscription sudah aktif.`
        : `Pembayaran invoice ${result.invoice_number} ditolak.`
    )
    verificationDialog.value = false
    await loadPage()
  } catch (error: unknown) {
    ElMessage.error(error instanceof Error ? error.message : 'Verifikasi pembayaran gagal.')
  } finally {
    savingVerification.value = false
  }
}
const saveCommissionRate = async () => {
  if (commissionRate.value === null || savingRate.value) {
    return
  }
  savingRate.value = true
  try {
    const result = await AdminBillingAPI.setCommissionRate(commissionRate.value)
    ElMessage.success(
      `Tarif fee admin berlaku mulai ${new Date(result.effective_from).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}.`
    )
    await loadPage()
  } catch (error: unknown) {
    ElMessage.error(error instanceof Error ? error.message : 'Persentase komisi gagal disimpan.')
  } finally {
    savingRate.value = false
  }
}
</script>

<style scoped lang="scss">
.admin-workspace {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 20px;
}
.page-heading {
  display: flex;
  gap: 16px;
  align-items: center;
  justify-content: space-between;
}
.page-heading h1 {
  margin: 0 0 6px;
  font-size: 24px;
}
.page-heading p {
  margin: 0;
  color: var(--el-text-color-secondary);
}
.summary-grid {
  row-gap: 16px;
}
.summary-card {
  height: 100%;
  cursor: pointer;
}
.summary-card span,
.summary-card small {
  display: block;
  color: var(--el-text-color-secondary);
}
.summary-card strong {
  display: block;
  margin: 12px 0 6px;
  font-size: 25px;
}
.next-steps {
  margin-top: 2px;
}
.shortcut-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.table-note {
  margin-bottom: 14px;
}
.commission-settings {
  margin-bottom: 2px;
}
.rate-row {
  display: flex;
  gap: 16px;
  align-items: center;
}
.rate-row > div:first-child {
  flex: 1;
}
.rate-row p {
  margin: 6px 0 0;
  line-height: 1.5;
  color: var(--el-text-color-secondary);
}
.dialog-invoice {
  margin: 0 0 18px;
  font-weight: 600;
}
.w-full {
  width: 100%;
}
small {
  color: var(--el-text-color-secondary);
}

@media (width <= 700px) {
  .admin-workspace {
    padding: 12px;
  }
  .page-heading,
  .rate-row {
    flex-direction: column;
    align-items: flex-start;
  }
  .rate-row :deep(.el-input-number) {
    width: 100%;
  }
}
</style>
