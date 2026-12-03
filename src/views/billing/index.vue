<template>
  <div class="billing-container">
    <el-row :gutter="20">
      <!-- 1. Current Plan & 3. Subscription Status -->
      <el-col :span="16">
        <el-card class="box-card mb-4">
          <template #header>
            <div class="card-header">
              <span>Paket Saat Ini</span>
              <el-tag :type="statusType" effect="dark">{{ statusText }}</el-tag>
            </div>
          </template>
          <div class="current-plan">
            <h2>{{ currentPlan.name }}</h2>
            <p class="price">Rp {{ currentPlan.price.toLocaleString() }} / bulan</p>
            <div class="billing-cycle">
              <el-icon><Calendar /></el-icon>
              <span>Tagihan berikutnya: {{ currentPlan.nextBillingDate }}</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 6. Payment Method -->
      <el-col :span="8">
        <el-card class="box-card mb-4">
          <template #header>
            <div class="card-header">
              <span>Metode Pembayaran</span>
              <el-button link type="primary" @click="handleEditPayment">Ubah</el-button>
            </div>
          </template>
          <div class="payment-method">
            <el-icon size="30"><CreditCard /></el-icon>
            <div class="card-info">
              <p><strong>Visa</strong> berakhiran 1234</p>
              <p class="expiry">Berlaku hingga 12/2028</p>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 4. Usage & Limits -->
    <el-card class="box-card mb-4">
      <template #header>
        <span>Penggunaan & Batasan</span>
      </template>
      <el-row :gutter="20">
        <el-col :span="12">
          <p>Penggunaan Proyek</p>
          <el-progress :percentage="50" :format="() => '5 / 10 Proyek'" />
        </el-col>
        <el-col :span="12">
          <p>Penggunaan Penyimpanan</p>
          <el-progress :percentage="30" :format="() => '3 GB / 10 GB'" status="warning" />
        </el-col>
      </el-row>
    </el-card>

    <!-- 7. Invoice History & 8. Payment History -->
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card class="box-card">
          <template #header>
            <span>Riwayat Tagihan (Invoice)</span>
          </template>
          <el-table :data="invoiceHistory" style="width: 100%">
            <el-table-column prop="date" label="Tanggal" width="120" />
            <el-table-column prop="invoiceNo" label="No. Invoice" />
            <el-table-column prop="amount" label="Jumlah">
              <template #default="scope"> Rp {{ scope.row.amount.toLocaleString() }} </template>
            </el-table-column>
            <el-table-column label="Aksi" width="100">
              <template #default>
                <el-button link type="primary" size="small">Unduh PDF</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card class="box-card">
          <template #header>
            <span>Riwayat Transaksi</span>
          </template>
          <el-table :data="paymentHistory" style="width: 100%">
            <el-table-column prop="date" label="Tanggal" width="120" />
            <el-table-column prop="method" label="Metode" />
            <el-table-column prop="amount" label="Jumlah">
              <template #default="scope"> Rp {{ scope.row.amount.toLocaleString() }} </template>
            </el-table-column>
            <el-table-column label="Status" width="100">
              <template #default="scope">
                <el-tag :type="scope.row.status === 'Success' ? 'success' : 'warning'" size="small">
                  {{ scope.row.status }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <!-- 10. Cancel Subscription -->
    <el-card class="box-card mt-4 danger-zone">
      <div class="danger-content">
        <div>
          <h4>Batalkan Langganan</h4>
          <p>Setelah dibatalkan, Anda tidak akan bisa mengakses fitur premium.</p>
        </div>
        <el-button type="danger" @click="handleCancelSubscription">Batalkan Langganan</el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Calendar, CreditCard } from '@element-plus/icons-vue'

// --- Data Mock (Sementara) ---
const currentPlan = ref({ id: 'pro', name: 'Pro Plan', price: 500000, nextBillingDate: '30 Des 2026' })
const statusText = ref('Active')
const statusType = computed<'success' | 'warning' | 'danger'>(() => 'success') // Bisa 'warning' untuk trial, 'danger' untuk expired

const invoiceHistory = ref([
  { date: '01 Nov 2026', invoiceNo: 'INV-2026-001', amount: 500000 },
  { date: '01 Okt 2026', invoiceNo: 'INV-2026-002', amount: 500000 },
])

const paymentHistory = ref([
  { date: '01 Nov 2026', method: 'Visa **** 1234', amount: 500000, status: 'Success' },
  { date: '01 Okt 2026', method: 'Visa **** 1234', amount: 500000, status: 'Success' },
])

// --- Aksi ---
const handleCancelSubscription = () => {
  ElMessageBox.confirm(
    'Apakah Anda yakin ingin membatalkan langganan? Tindakan ini tidak dapat dibatalkan.',
    'Peringatan',
    {
      confirmButtonText: 'Ya, Batalkan',
      cancelButtonText: 'Tidak',
      type: 'error',
    }
  )
    .then(() => {
      ElMessage.error('Langganan telah dibatalkan.')
    })
    .catch(() => {})
}

const handleEditPayment = () => ElMessage.info('Fitur ubah metode pembayaran segera hadir!')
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
