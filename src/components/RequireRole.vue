<!-- src/components/RequireRole.vue -->
<template>
  <div v-if="hasPermission">
    <slot/>
  </div>
  <div v-else class="text-center p-5">
    <h3>Không có quyền truy cập</h3>
    <router-link to="/home">Quay lại trang chủ</router-link>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'

defineProps(['role'])
const auth = useAuthStore()
const hasPermission = computed(() => auth.role === props.role)
</script>