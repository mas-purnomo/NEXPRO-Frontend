<template>
  <div class="message">
    <el-popover placement="bottom" :width="310" trigger="click">
      <template #reference>
        <el-badge :value="5" class="item">
          <line-md-bell class="cursor-pointer" />
        </el-badge>
      </template>
      <el-tabs v-model="activeName">
        <el-tab-pane label="Notifikasi (5)" name="first">
          <div class="message-list">
            <div class="message-item">
              <img src="@/assets/images/msg01.webp" alt="" class="message-icon" />
              <div class="message-content">
                <span class="message-title">Informasi NEXPRO</span>
                <span class="message-date">1 menit yang lalu</span>
              </div>
            </div>
            <div class="message-item">
              <img src="@/assets/images/msg02.webp" alt="" class="message-icon" />
              <div class="message-content">
                <span class="message-title">Informasi NEXPRO</span>
                <span class="message-date">1 jam yang lalu</span>
              </div>
            </div>
            <div class="message-item">
              <img src="@/assets/images/msg03.webp" alt="" class="message-icon" />
              <div class="message-content">
                <span class="message-title">Informasi NEXPRO</span>
                <span class="message-date">12 jam yang lalu</span>
              </div>
            </div>
            <div class="message-item">
              <img src="@/assets/images/msg04.webp" alt="" class="message-icon" />
              <div class="message-content">
                <span class="message-title">Informasi NEXPRO</span>
                <span class="message-date">1 minggu yang lalu</span>
              </div>
            </div>
            <div class="message-item">
              <img src="@/assets/images/msg05.webp" alt="" class="message-icon" />
              <div class="message-content">
                <span class="message-title">Informasi NEXPRO</span>
                <span class="message-date">1 bulan yang lalu</span>
              </div>
            </div>
          </div>
        </el-tab-pane>
        <el-tab-pane label="Pesan (0)" name="second">
          <div class="message-empty">
            <img src="@/assets/images/noData.webp" alt="noData" />
            <div>Belum ada pesan</div>
          </div>
        </el-tab-pane>
        <el-tab-pane label="Tugas (0)" name="third">
          <div class="message-empty">
            <img src="@/assets/images/noData.webp" alt="noData" />
            <div>Belum ada tugas</div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-popover>
  </div>
</template>

<script setup lang="ts">
import { ElBadge, ElPopover, ElTabPane, ElTabs } from 'element-plus'
import { ref } from 'vue'
import LineMdBell from '~icons/line-md/bell?width=20px&height=20px'
const activeName = ref('first')
</script>

<style scoped lang="scss">
.message-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 260px;
  line-height: 45px;
}
.message-list {
  display: flex;
  flex-direction: column;
  .message-item {
    display: flex;
    align-items: center;
    padding: 20px 0;
    border-bottom: 1px solid var(--el-border-color-light);
    &:last-child {
      border: none;
    }
    .message-icon {
      width: 40px;
      height: 40px;
      margin: 0 20px 0 5px;
    }
    .message-content {
      display: flex;
      flex-direction: column;
      .message-title {
        margin-bottom: 5px;
      }
      .message-date {
        font-size: 12px;
        color: var(--el-text-color-secondary);
      }
    }
  }
}
</style>
