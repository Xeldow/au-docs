<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useData } from 'vitepress'

type StyleFamily = 'journal' | 'tech'

const STORAGE_KEY = 'au-docs-style-family'
const { isDark } = useData()

// 初始状态与服务端渲染保持一致，挂载后再读取本地偏好并同步主题属性
const family = ref<StyleFamily>('journal')
const mounted = ref(false)

function normalizeFamily(raw: string | null): StyleFamily {
  return raw === 'tech' ? 'tech' : 'journal'
}

function applyThemeAttributes(nextFamily: StyleFamily, dark: boolean) {
  if (typeof document === 'undefined') return
  const scheme = dark ? 'dark' : 'light'
  const root = document.documentElement
  root.setAttribute('data-au-theme-family', nextFamily)
  root.setAttribute('data-au-theme-scheme', scheme)
  root.setAttribute('data-au-theme', `${nextFamily}-${scheme}`)
}

function persistFamily(nextFamily: StyleFamily) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, nextFamily)
  } catch {
    // 忽略隐私模式下存储受限
  }
}

function toggleFamily() {
  const next: StyleFamily = family.value === 'journal' ? 'tech' : 'journal'
  family.value = next
  persistFamily(next)
  applyThemeAttributes(next, isDark.value)
}

function handleStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY) return
  const synced = normalizeFamily(event.newValue)
  if (synced !== family.value) {
    family.value = synced
  }
}

onMounted(() => {
  let saved: StyleFamily = 'journal'
  if (typeof window !== 'undefined') {
    try {
      saved = normalizeFamily(window.localStorage.getItem(STORAGE_KEY))
    } catch {
      saved = 'journal'
    }
    window.addEventListener('storage', handleStorage)
  }
  family.value = saved
  mounted.value = true
  applyThemeAttributes(saved, isDark.value)
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('storage', handleStorage)
  }
})

watch(
  [family, isDark],
  ([nextFamily, dark]) => {
    if (typeof window === 'undefined' || !mounted.value) return
    applyThemeAttributes(nextFamily, dark)
  },
  { flush: 'post' }
)

const currentLabel = computed(() => (family.value === 'tech' ? '蓝科技' : '手账'))
const switchTitle = computed(() =>
  family.value === 'tech' ? '当前：蓝科技风格，点击切换为手账风格' : '当前：手账风格，点击切换为蓝科技风格'
)
</script>

<template>
  <div class="au-style-switch-wrap">
    <button
      type="button"
      class="au-style-switch"
      :class="`is-${family}`"
      data-au-style-switch
      :data-au-family="family"
      :title="switchTitle"
      :aria-label="switchTitle"
      :aria-pressed="family === 'tech'"
      @click="toggleFamily"
    >
      <span class="au-style-switch-dot" aria-hidden="true" />
      <svg
        v-if="family === 'journal'"
        class="au-style-switch-icon"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
      >
        <rect x="3" y="2.2" width="10" height="11.6" rx="2.2" stroke="currentColor" stroke-width="1.4" />
        <path d="M5.6 5.6h4.8M5.6 8.3h4.8M5.6 11h3" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" />
      </svg>
      <svg
        v-else
        class="au-style-switch-icon"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
      >
        <path d="M8 1.8l5.2 3v6.4L8 14.2l-5.2-3V4.8L8 1.8z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" />
        <circle cx="8" cy="8" r="2" fill="currentColor" />
      </svg>
      <span class="au-style-switch-text">{{ currentLabel }}</span>
    </button>
  </div>
</template>
