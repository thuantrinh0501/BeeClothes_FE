<template>
  <div class="container my-5">
    <NhanVienFilter
      :provinces="provinces"
      v-model:searchText="searchText"
      v-model:filterQuyen="filterQuyen"
      v-model:filterTrangThai="filterTrangThai"
      v-model:filterTinh="filterTinh"
    />

    <NhanVienTable
      :nhanVienList="nhanVienList"
      :provinces="provinces"
      :searchText="searchText"
      :filterQuyen="filterQuyen"
      :filterTrangThai="filterTrangThai"
      :filterTinh="filterTinh"
      @edit="editNhanVien"
      @toggleStatus="toggleStatus"
    />

    <NhanVienModal
      v-if="showModal"
      :nhanVien="currentNhanVien"
      :provinces="provinces"
      @close="showModal = false"
      @saved="loadNhanVien"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

import NhanVienFilter from './NhanVienFilter.vue'
import NhanVienTable from './NhanVienTable.vue'
import NhanVienModal from './NhanVienModal.vue'

const nhanVienList = ref([])
const provinces = ref([])

const searchText = ref('')
const filterQuyen = ref('')
const filterTrangThai = ref('')
const filterTinh = ref('')

const showModal = ref(false)
const currentNhanVien = ref(null)

async function loadNhanVien() {
  try {
    const res = await axios.get('/nhan-vien')
    nhanVienList.value = res.data
  } catch (err) {
    console.error(err)
  }
}

async function loadProvinces() {
  try {
    const res = await axios.get('https://provinces.open-api.vn/api/p/')
    provinces.value = res.data
  } catch (err) {
    console.error(err)
  }
}

function openAddModal() {
  currentNhanVien.value = null
  showModal.value = true
}

async function editNhanVien(id) {
  try {
    const res = await axios.get(`/nhan-vien/detail/${id}`)
    currentNhanVien.value = res.data
    showModal.value = true
  } catch (err) {
    console.error(err)
  }
}

async function toggleStatus(id) {
  if (!confirm('Bạn có chắc muốn thay đổi trạng thái nhân viên này?')) return
  try {
    await axios.post(`/nhan-vien/toggle/${id}`)
    loadNhanVien()
  } catch (err) {
    console.error(err)
  }
}

onMounted(() => {
  loadNhanVien()
  loadProvinces()
})
</script>
