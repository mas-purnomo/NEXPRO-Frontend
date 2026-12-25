<template>
  <div class="message">
    <el-popover placement="bottom" :width="310" trigger="click" @show="handlePopoverShow">
      <template #reference>
        <el-badge :value="unreadCount" :hidden="unreadCount === 0" :max="99" class="item">
          <line-md-bell class="cursor-pointer" />
        </el-badge>
      </template>

      <el-tabs v-model="activeName">
        <el-tab-pane :label="`Notifikasi (${unreadCount})`" name="first">
          <div v-if="unreadCount > 0" class="message-actions">
            <span role="button" tabindex="0" @click="markAllRead" @keydown.enter="markAllRead">
              Tandai semua dibaca
            </span>
          </div>

          <div v-if="loading" class="message-empty">
            <span>Memuat notifikasi...</span>
          </div>
          <div v-else-if="notifications.length === 0" class="message-empty">
            <img src="@/assets/images/noData.webp" alt="Tidak ada notifikasi" />
            <div>Belum ada notifikasi</div>
          </div>
          <div v-else class="message-list">
            <div
              v-for="item in notifications"
              :key="item.id"
              class="message-item"
              :class="{ 'is-unread': !item.is_read }"
              role="button"
              tabindex="0"
              @click="markAsRead(item)"
              @keydown.enter="markAsRead(item)"
            >
              <img :src="item.event_type === 'field_opname' ? opnameIcon : materialIcon" alt="" class="message-icon" />
              <div class="message-content">
                <span class="message-title">{{ item.title }}</span>
                <span class="message-description">{{ item.message }}</span>
                <span class="message-date">{{ formatRelativeDate(item.created_at) }}</span>
              </div>
              <span v-if="!item.is_read" class="unread-dot" aria-label="Belum dibaca" />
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
import { onMounted, onUnmounted, ref } from 'vue'
import { ElBadge, ElPopover, ElTabPane, ElTabs, ElMessage } from 'element-plus'
import LineMdBell from '~icons/line-md/bell?width=20px&height=20px'
import { NexproAPI, type NexproNotification } from '@/api/nexpro'
import materialIcon from '@/assets/images/msg01.webp'
import opnameIcon from '@/assets/images/msg02.webp'

const activeName = ref('first')
const notifications = ref<NexproNotification[]>([])
const unreadCount = ref(0)
const loading = ref(false)
let refreshTimer: ReturnType<typeof setInterval> | undefined

const loadNotifications = async (showError = false) => {
  if (loading.value) {
    return
  }
  loading.value = true
  try {
    const result = await NexproAPI.getNotifications({ limit: 30 })
    notifications.value = result.items ?? []
    unreadCount.value = result.unread_count ?? 0
  } catch {
    if (showError) {
      ElMessage.warning('Notifikasi belum dapat dimuat. Periksa koneksi server.')
    }
  } finally {
    loading.value = false
  }
}

const handlePopoverShow = () => {
  void loadNotifications(true)
}

const markAsRead = async (item: NexproNotification) => {
  if (item.is_read) {
    return
  }
  try {
    await NexproAPI.markNotificationRead(item.id)
    item.is_read = true
    unreadCount.value = Math.max(0, unreadCount.value - 1)
  } catch {
    // Interceptor HTTP menampilkan pesan kegagalan.
  }
}

const markAllRead = async () => {
  if (unreadCount.value === 0) {
    return
  }
  try {
    await NexproAPI.markAllNotificationsRead()
    notifications.value = notifications.value.map(item => ({ ...item, is_read: true }))
    unreadCount.value = 0
  } catch {
    // Interceptor HTTP menampilkan pesan kegagalan.
  }
}

const formatRelativeDate = (value: string) => {
  const normalized = value.includes('T') ? value : `${value.replace(' ', 'T')}Z`
  const date = new Date(normalized)
  if (Number.isNaN(date.getTime())) {
    return value
  }

  const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000))
  if (seconds < 60) {
    return 'Baru saja'
  }
  if (seconds < 3600) {
    return `${Math.floor(seconds / 60)} menit yang lalu`
  }
  if (seconds < 86400) {
    return `${Math.floor(seconds / 3600)} jam yang lalu`
  }
  if (seconds < 604800) {
    return `${Math.floor(seconds / 86400)} hari yang lalu`
  }

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

onMounted(() => {
  void loadNotifications()
  refreshTimer = setInterval(() => void loadNotifications(), 60000)
})

onUnmounted(() => {
  if (refreshTimer) {
    clearInterval(refreshTimer)
  }
})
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
.message-actions {
  display: flex;
  justify-content: flex-end;
  padding: 0 4px 8px;
  font-size: 12px;
  color: var(--el-color-primary);
  span {
    cursor: pointer;
  }
}
.message-list {
  display: flex;
  flex-direction: column;
  max-height: 360px;
  overflow-y: auto;
  .message-item {
    position: relative;
    display: flex;
    align-items: center;
    padding: 14px 4px;
    cursor: pointer;
    border-bottom: 1px solid var(--el-border-color-light);
    &:last-child {
      border: none;
    }
    &.is-unread {
      background: var(--el-fill-color-light);
      border-radius: 6px;
    }
    .message-icon {
      flex: 0 0 40px;
      width: 40px;
      height: 40px;
      margin: 0 12px 0 5px;
      object-fit: contain;
    }
    .message-content {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-width: 0;
      .message-title {
        margin-bottom: 4px;
        font-weight: 600;
      }
      .message-description {
        font-size: 12px;
        line-height: 1.4;
        color: var(--el-text-color-regular);
        overflow-wrap: anywhere;
      }
      .message-date {
        margin-top: 5px;
        font-size: 12px;
        color: var(--el-text-color-secondary);
      }
    }
    .unread-dot {
      flex: 0 0 7px;
      width: 7px;
      height: 7px;
      margin-left: 6px;
      background: var(--el-color-primary);
      border-radius: 50%;
    }
  }
}
</style>
