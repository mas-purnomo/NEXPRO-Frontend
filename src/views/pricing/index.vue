<template>
  <div class="pricing-page">
    <div class="page-header">
      <h2>Pilihan Paket Langganan</h2>
      <p>Pilih paket sesuai kebutuhan pengelolaan proyek Anda.</p>
    </div>

    <el-row :gutter="20">
      <el-col v-for="plan in pricingPlans" :key="plan.id" :xs="24" :sm="12" :md="8">
        <el-card class="pricing-card" :class="{ 'is-active': plan.id === currentPlan }">
          <h3>{{ plan.name }}</h3>

          <div class="price">
            Rp {{ plan.price.toLocaleString('id-ID') }}
            <span>/bulan</span>
          </div>

          <ul class="features">
            <li v-for="feature in plan.features" :key="feature">
              <el-icon color="#67C23A"><Check /></el-icon>
              {{ feature }}
            </li>
          </ul>

          <el-button type="primary" class="choose-button" :disabled="plan.id === currentPlan" @click="choosePlan(plan)">
            {{ plan.id === currentPlan ? 'Paket Aktif' : 'Pilih Paket Ini' }}
          </el-button>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Check } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const currentPlan = ref('pro')

const pricingPlans = [
  {
    id: 'basic',
    name: 'Basic',
    price: 100000,
    features: ['5 Proyek', '1 GB Storage', 'Support Email'],
  },
  {
    id: 'pro',
    name: 'Pro Plan',
    price: 500000,
    features: ['10 Proyek', '10 GB Storage', 'Priority Support', 'Laporan Lengkap'],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 1500000,
    features: ['Unlimited Proyek', '100 GB Storage', 'Dedicated Support', 'Kustomisasi'],
  },
]

const choosePlan = plan => {
  currentPlan.value = plan.id
  // Navigate to Sign Up Bos with plan selection
  router.push({ name: 'masukBos', query: { plan: plan.id } }).then(() => {
    ElMessage.info('Paket ' + plan.name + ' dipilih. Silakan lengkapi formulir pendaftaran.')
  })
}
</script>

<style scoped lang="scss">
.pricing-page {
  padding: 10px;
}
.page-header {
  margin-bottom: 24px;
  h2 {
    margin-bottom: 8px;
  }
  p {
    color: #909399;
  }
}
.pricing-card {
  height: 100%;
  margin-bottom: 20px;
  text-align: center;
  transition: all 0.3s;
  &.is-active {
    border: 2px solid #409eff;
  }
  .price {
    margin: 20px 0;
    font-size: 25px;
    font-weight: bold;
    span {
      font-size: 14px;
      font-weight: normal;
      color: #909399;
    }
  }
  .features {
    min-height: 130px;
    padding: 0;
    text-align: left;
    list-style: none;
    li {
      display: flex;
      gap: 8px;
      align-items: center;
      margin-bottom: 12px;
    }
  }
  .choose-button {
    width: 100%;
    margin-top: 15px;
  }
}
</style>
