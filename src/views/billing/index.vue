<template>
  <div class="billing-container">
    <el-row :gutter="20">
      <!-- 1. Current Plan & 3. Subscription Status -->
      <el-col :span="24">
        <el-card class="box-card mb-4">
          <template #header>
            <div class="card-header">
              <span>Paket Saat Ini</span>
              <el-tag :type="statusType" effect="dark">{{ statusText }}</el-tag>
            </div>
          </template>
          <div class="current-plan">
            <p>Perusahaan: {{ billingData?.company_name || '-' }}</p>
            <h2>{{ currentPlanName }}</h2>
            <p class="price">
              {{
                billingData?.subscription?.billing_cycle === 'annual'
                  ? 'Langganan Tahunan'
                  : billingData?.subscription
                    ? 'Langganan Bulanan'
                    : 'Belum ada paket aktif'
              }}
            </p>
            <div class="billing-cycle">
              <el-icon><Calendar /></el-icon>
              <span>Mulai: {{ formatDate(billingData?.subscription?.started_at) }}</span>
            </div>
            <div class="billing-cycle">
              <el-icon><Calendar /></el-icon>
              <span>Berakhir: {{ formatDate(billingData?.subscription?.expires_at) }}</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Lisensi Pelaksana -->
    <el-card class="box-card mb-4">
      <template #header>
        <span>Lisensi Pelaksana</span>
      </template>
      <el-row :gutter="20">
        <el-col :span="12">
          <p>Pelaksana Aktif</p>
          <h2>{{ billingData?.pelaksana.active_count ?? 0 }}</h2>
        </el-col>
        <el-col :span="12">
          <p>Kuota Lisensi</p>
          <h2>{{ billingData?.pelaksana.quota ?? 0 }}</h2>
        </el-col>
      </el-row>
      <el-progress :percentage="pelaksanaUsagePercent" />
    </el-card>
    <!-- 7. Invoice History & 8. Payment History -->
    <el-row :gutter="20">
      <el-col :span="24">
        <el-card class="box-card">
          <template #header>
            <span>Riwayat Tagihan (Invoice)</span>
          </template>
          <el-table :data="billingData?.invoices ?? []" style="width: 100%" empty-text="Belum ada tagihan">
            <el-table-column prop="issued_at" label="Tanggal" width="125">
              <template #default="scope">{{ formatDate(scope.row.issued_at) }}</template>
            </el-table-column>
            <el-table-column prop="invoice_number" label="No. Invoice" min-width="190" />
            <el-table-column label="Jumlah" min-width="135">
              <template #default="scope">{{ formatInvoiceAmount(scope.row as BillingInvoice) }}</template>
            </el-table-column>
            <el-table-column label="Status" width="130">
              <template #default="scope">
                <el-tag :type="getInvoiceStatusType(scope.row.status)" size="small">
                  {{ formatInvoiceStatus(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="Pembayaran" min-width="190">
              <template #default="scope">
                <el-tag v-if="scope.row.latest_payment_status === 'pending'" type="warning">Menunggu Verifikasi</el-tag>
                <el-button
                  v-else-if="['unpaid', 'overdue'].includes(scope.row.status)"
                  link
                  type="primary"
                  @click="openPayment(scope.row as BillingInvoice)"
                  >Laporkan Pembayaran</el-button
                >
                <span v-else>—</span>
              </template>
            </el-table-column>
            <el-table-column label="Invoice" width="135" fixed="right">
              <template #default="scope"
                ><el-button link type="primary" @click="printInvoice(scope.row as BillingInvoice)"
                  >Lihat / Unduh</el-button
                ></template
              >
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog v-model="paymentDialog" title="Laporkan Pembayaran" width="480px">
      <p v-if="selectedInvoice">
        Invoice {{ selectedInvoice.invoice_number }} · {{ formatInvoiceAmount(selectedInvoice) }}
      </p>
      <el-form label-position="top">
        <el-form-item label="Metode Pembayaran"
          ><el-select v-model="paymentForm.payment_method" class="w-full"
            ><el-option label="Transfer bank" value="Transfer bank" /><el-option
              label="Tunai"
              value="Tunai" /><el-option label="Lainnya" value="Lainnya" /></el-select
        ></el-form-item>
        <el-form-item label="Nomor referensi / keterangan bukti" required
          ><el-input v-model="paymentForm.payment_reference" maxlength="160"
        /></el-form-item>
      </el-form>
      <el-alert
        title="Pembayaran akan ditinjau administrator. Langganan aktif setelah pembayaran diverifikasi."
        type="info"
        :closable="false"
      />
      <template #footer
        ><el-button @click="paymentDialog = false">Batal</el-button
        ><el-button type="primary" :loading="submittingPayment" @click="submitPayment"
          >Kirim Laporan</el-button
        ></template
      >
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue'
import { Calendar } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { BillingAPI, type BillingInvoice, type BillingMeResponse } from '@/api/billing'

// --- Data Billing Aktual ---
const billingData = ref<BillingMeResponse | null>(null)
const paymentDialog = ref(false)
const submittingPayment = ref(false)
const selectedInvoice = ref<BillingInvoice | null>(null)
const paymentForm = reactive({ payment_method: 'Transfer bank', payment_reference: '' })

const openPayment = (invoice: BillingInvoice) => {
  selectedInvoice.value = invoice
  paymentForm.payment_method = 'Transfer bank'
  paymentForm.payment_reference = ''
  paymentDialog.value = true
}
const submitPayment = async () => {
  if (!selectedInvoice.value || !paymentForm.payment_reference.trim() || submittingPayment.value) {
    return
  }
  submittingPayment.value = true
  try {
    await BillingAPI.reportPayment(selectedInvoice.value.id, {
      payment_method: paymentForm.payment_method,
      payment_reference: paymentForm.payment_reference.trim(),
    })
    ElMessage.success('Laporan pembayaran dikirim untuk ditinjau administrator.')
    paymentDialog.value = false
    await loadBilling()
  } catch (error: unknown) {
    ElMessage.error(error instanceof Error ? error.message : 'Laporan pembayaran gagal dikirim.')
  } finally {
    submittingPayment.value = false
  }
}

const currentPlanName = computed(() => {
  const subscription = billingData.value?.subscription
  if (!subscription) {
    return 'Belum Berlangganan'
  }
  return subscription.billing_cycle === 'annual' ? 'Paket Bos Tahunan' : 'Paket Bos Bulanan'
})

const pelaksanaUsagePercent = computed(() => {
  const pelaksana = billingData.value?.pelaksana
  if (!pelaksana || pelaksana.quota <= 0) {
    return 0
  }
  return Math.min(100, Math.round((pelaksana.active_count / pelaksana.quota) * 100))
})
const statusText = computed(() => {
  const status = billingData.value?.subscription?.status
  const labels: Record<string, string> = {
    active: 'Aktif',
    pending_payment: 'Menunggu Pembayaran',
    expired: 'Kedaluwarsa',
    cancelled: 'Dibatalkan',
    suspended: 'Ditangguhkan',
  }
  return status ? labels[status] || status : 'Belum Berlangganan'
})

const statusType = computed<'success' | 'warning' | 'danger'>(() => {
  const status = billingData.value?.subscription?.status
  if (status === 'active') {
    return 'success'
  }
  if (status === 'pending_payment') {
    return 'warning'
  }
  return 'danger'
})

const formatDate = (value: string | null | undefined) => {
  if (!value) {
    return '-'
  }
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}

const formatInvoiceAmount = (invoice: BillingInvoice) => {
  const minorUnit = invoice.currency_minor_unit ?? 0
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: invoice.currency,
    minimumFractionDigits: minorUnit,
    maximumFractionDigits: minorUnit,
  }).format(invoice.total_amount / 10 ** minorUnit)
}

const escapeHtml = (value: unknown) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    character =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character] as string
  )

const printInvoice = (invoice: BillingInvoice) => {
  const printWindow = window.open('', '_blank', 'width=900,height=750')
  if (!printWindow) {
    ElMessage.warning('Izinkan pop-up untuk membuka invoice.')
    return
  }
  const amount = (value: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: invoice.currency,
      minimumFractionDigits: invoice.currency_minor_unit,
      maximumFractionDigits: invoice.currency_minor_unit,
    }).format(value / 10 ** invoice.currency_minor_unit)
  const period =
    invoice.period_start && invoice.period_end
      ? `${formatDate(invoice.period_start)} – ${formatDate(invoice.period_end)}`
      : '—'
  const rows = (invoice.items || [])
    .map(
      item =>
        `<tr><td>${escapeHtml(item.description)}</td><td class="num">${item.quantity}</td><td class="num">${amount(item.unit_price)}</td><td class="num">${amount(item.line_total)}</td></tr>`
    )
    .join('')
  const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Invoice ${escapeHtml(invoice.invoice_number)}</title><style>
    *{box-sizing:border-box}body{font:14px Arial,sans-serif;color:#182230;margin:0;background:#f3f5f8}.sheet{max-width:850px;margin:28px auto;background:#fff;padding:48px 54px;box-shadow:0 8px 32px #1c2a3a18}.top{display:flex;justify-content:space-between;border-bottom:2px solid #17345b;padding-bottom:24px}.brand{font-size:26px;font-weight:700;color:#17345b;letter-spacing:1px}.tag{color:#64748b;margin-top:6px}.title{text-align:right}.title h1{margin:0;font-size:28px;letter-spacing:2px}.muted{color:#64748b}.meta{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:26px 0}.box{background:#f7f9fc;padding:14px;border-radius:6px}.box strong{display:block;margin-bottom:6px}.section{margin:26px 0}.section h3{font-size:14px;margin:0 0 10px}.table{width:100%;border-collapse:collapse}.table th{background:#17345b;color:#fff;text-align:left;padding:11px 9px}.table td{border-bottom:1px solid #e5eaf0;padding:12px 9px}.num{text-align:right;white-space:nowrap}.totals{width:310px;margin:20px 0 0 auto}.totals div{display:flex;justify-content:space-between;padding:7px 0}.grand{border-top:2px solid #17345b;margin-top:6px;padding-top:12px!important;font-size:17px;font-weight:700}.notice{background:#f7f9fc;padding:15px;border-left:3px solid #e2a53b;color:#475569;line-height:1.55}.foot{border-top:1px solid #e5eaf0;margin-top:32px;padding-top:16px;color:#64748b;font-size:12px}@media print{body{background:#fff}.sheet{margin:0;max-width:none;box-shadow:none;padding:25mm 20mm}.actions{display:none}}
    </style></head><body><main class="sheet"><header class="top"><div><div class="brand">NEXPRO</div><div class="tag">Layanan langganan NEXPRO</div></div><div class="title"><h1>INVOICE</h1><div>${escapeHtml(invoice.invoice_number)}</div></div></header>
    <section class="meta"><div class="box"><strong>Ditagihkan kepada</strong>${escapeHtml(billingData.value?.company_name || 'Pelanggan NEXPRO')}<div class="muted">Periode: ${escapeHtml(period)}</div><div class="muted">Siklus: ${invoice.billing_cycle === 'annual' ? 'Tahunan' : 'Bulanan'}</div></div><div class="box"><strong>Informasi invoice</strong><div>Tanggal terbit: ${escapeHtml(formatDate(invoice.issued_at))}</div><div>Jatuh tempo: ${escapeHtml(formatDate(invoice.due_at))}</div><div>Status: ${escapeHtml(formatInvoiceStatus(invoice.status))}</div></div></section>
    <section class="section"><h3>Rincian tagihan</h3><table class="table"><thead><tr><th>Deskripsi</th><th class="num">Jumlah</th><th class="num">Harga satuan</th><th class="num">Total</th></tr></thead><tbody>${rows || '<tr><td colspan="4">Rincian tidak tersedia</td></tr>'}</tbody></table><div class="totals"><div><span>Subtotal</span><strong>${amount(invoice.subtotal)}</strong></div><div><span>Diskon</span><strong>− ${amount(invoice.discount_amount)}</strong></div><div class="grand"><span>Total tagihan</span><span>${amount(invoice.total_amount)}</span></div></div></section>
    <section class="section"><h3>Pembayaran</h3><div class="notice">Silakan lakukan pembayaran sesuai total tagihan dan cantumkan nomor invoice sebagai referensi. Setelah pembayaran, laporkan melalui halaman Billing untuk ditinjau administrator.</div></section><div class="foot">Dokumen tagihan komersial NEXPRO. Rincian pajak belum dicantumkan. Identitas resmi penerbit akan dilengkapi setelah ditetapkan.</div><div class="actions" style="text-align:right;margin-top:22px"><button onclick="window.print()">Cetak / Simpan sebagai PDF</button></div></main></body></html>`
  printWindow.document.open()
  printWindow.document.write(html)
  printWindow.document.close()
}

const formatInvoiceStatus = (status: string) => {
  const labels: Record<string, string> = {
    issued: 'Diterbitkan',
    pending: 'Menunggu Pembayaran',
    pending_payment: 'Menunggu Pembayaran',
    paid: 'Lunas',
    overdue: 'Jatuh Tempo',
    cancelled: 'Dibatalkan',
    void: 'Dibatalkan',
  }
  return labels[status?.toLowerCase()] || status
}

const getInvoiceStatusType = (status: string): 'success' | 'warning' | 'danger' | 'info' => {
  const normalized = status?.toLowerCase()
  if (normalized === 'paid') {
    return 'success'
  }
  if (['pending', 'pending_payment', 'issued'].includes(normalized)) {
    return 'warning'
  }
  if (['overdue', 'expired'].includes(normalized)) {
    return 'danger'
  }
  return 'info'
}
const loadBilling = async () => {
  try {
    billingData.value = await BillingAPI.getMyBilling()
  } catch {
    billingData.value = null
  }
}

onMounted(loadBilling)
</script>

<style scoped lang="scss">
.billing-container {
  padding: 20px;
}
.mb-4 {
  margin-bottom: 20px;
}
.mt-4 {
  margin-top: 20px;
}
.w-full {
  width: 100%;
}
.section-title {
  margin-bottom: 15px;
  font-size: 18px;
  font-weight: bold;
}
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.current-plan {
  h2 {
    margin: 0;
    color: #409eff;
  }
  .price {
    margin: 10px 0;
    font-size: 18px;
    color: #606266;
  }
  .billing-cycle {
    display: flex;
    gap: 8px;
    align-items: center;
    color: #909399;
  }
}
.payment-method {
  display: flex;
  gap: 15px;
  align-items: center;
  .card-info p {
    margin: 0;
  }
  .expiry {
    font-size: 12px;
    color: #909399;
  }
}
.pricing-card {
  text-align: center;
  transition: all 0.3s;
  &.is-active {
    border: 2px solid #409eff;
    transform: scale(1.02);
  }
  .price {
    margin: 15px 0;
    color: #303133;
    span {
      font-size: 14px;
      color: #909399;
    }
  }
  .features {
    padding: 0;
    text-align: left;
    list-style: none;
    li {
      display: flex;
      gap: 8px;
      align-items: center;
      margin-bottom: 10px;
    }
  }
}
.danger-zone {
  border-color: #f56c6c;
  .danger-content {
    display: flex;
    align-items: center;
    justify-content: space-between;
    h4 {
      margin: 0 0 5px;
      color: #f56c6c;
    }
    p {
      margin: 0;
      font-size: 12px;
      color: #909399;
    }
  }
}
</style>
