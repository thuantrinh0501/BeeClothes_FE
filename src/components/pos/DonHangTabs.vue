<template>
  <div class="flex gap-2 mb-2">
    <div
      v-for="(tab, i) in tabs"
      :key="i"
      class="px-4 py-2 rounded cursor-pointer"
      :class="tab.active ? 'bg-blue-600 text-white' : 'bg-gray-100 hover:bg-gray-200'"
      @click="selectTab(i)"
    >
      {{ tab.name }}
    </div>
    <button @click="addTab" class="bg-green-600 text-white px-3 rounded">+</button>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const tabs = ref([{ name: 'Đơn 1', active: true }])

const addTab = () => {
  tabs.value.forEach((t) => (t.active = false))
  tabs.value.push({ name: `Đơn ${tabs.value.length + 1}`, active: true })
}

const selectTab = (i) => {
  tabs.value.forEach((t, index) => (t.active = index === i))
}
</script>
