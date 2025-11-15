<template>
  <div class="container my-5">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 class="fw-bold text-primary">Quản lý Nhân Viên</h3>
      <button class="btn btn-primary" @click="openAddModal">
        <i class="bi bi-plus-lg"></i> Thêm nhân viên
      </button>
    </div>

    <!-- Filter -->
    <NhanVienFilter
      :provinces="provinces"
      v-model:searchText="search"
      v-model:filterQuyen="filterQuyen"
      v-model:filterTrangThai="filterTrangThai"
      v-model:filterTinh="filterTinh"
    />

    <!-- Table -->
    <NhanVienTable
      :nhanvien="filteredNhanVien"
      @edit="openEditModal"
      @toggle="toggleTrangThai"
      @delete="confirmDelete"
    />

    <!-- Modal Thêm/Sửa -->
    <NhanVienModal
      v-if="showModal"
      :nhan-vien="selectedNhanVien"
      :provinces="provinces"
      @close="closeModal"
      @saved="loadNhanVien"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import NhanVienFilter from '@/components/nhanvien/NhanVienFilter.vue'
import NhanVienTable from '@/components/nhanvien/NhanVienTable.vue'
import NhanVienModal from '@/components/nhanvien/NhanVienModal.vue'

// Dữ liệu
const nhanVien = ref([])
const provinces = ref([])

// Filter
const search = ref('')
const filterQuyen = ref('')
const filterTrangThai = ref('')
const filterTinh = ref('')

// Modal
const showModal = ref(false)
const selectedNhanVien = ref(null)

// Computed filtered list
const filteredNhanVien = computed(() => {
  if (!Array.isArray(nhanVien.value)) return []

  return nhanVien.value.filter((nv) => {
    return (
      (!search.value || nv.ten_nhan_vien?.toLowerCase().includes(search.value.toLowerCase())) &&
      (!filterQuyen.value || nv.ten_phan_quyen === filterQuyen.value) &&
      (!filterTrangThai.value || nv.trang_thai?.toString() === filterTrangThai.value) &&
      (!filterTinh.value || nv.tinh_thanh_pho === filterTinh.value)
    )
  })
})

// API: load nhân viên
async function loadNhanVien() {
  try {
    const res = await axios.get('http://localhost:5000/api/nhan-vien')
    console.log('Kết quả API:', res.data) // 👈 Kiểm tra API trả về gì

    // Đảm bảo luôn gán mảng vào nhanVien
    if (Array.isArray(res.data)) {
      nhanVien.value = res.data
    } else if (Array.isArray(res.data.data)) {
      nhanVien.value = res.data.data
    } else if (Array.isArray(res.data.nhanVien)) {
      nhanVien.value = res.data.nhanVien
    } else {
      nhanVien.value = []
    }
  } catch (err) {
    console.error(err)
    alert('Lỗi load dữ liệu nhân viên!')
  }
}

// API: load tỉnh
async function loadProvinces() {
  try {
    const res = await axios.get('https://provinces.open-api.vn/api/p/')
    provinces.value = res.data
  } catch (err) {
    console.error(err)
  }
}

// Modal actions
function openAddModal() {
  selectedNhanVien.value = null
  showModal.value = true
}

function openEditModal(nv) {
  selectedNhanVien.value = nv
  showModal.value = true
}

function closeModal() {
  showModal.value = false
}

// Toggle trạng thái
async function toggleTrangThai(id) {
  try {
    await axios.post(`/nhan-vien/toggle/${id}`)
    loadNhanVien()
  } catch (err) {
    console.error(err)
    alert('Không thể thay đổi trạng thái')
  }
}

// Xóa nhân viên
async function confirmDelete(id) {
  if (confirm('Bạn có chắc muốn xóa nhân viên này?')) {
    try {
      await axios.delete(`/nhan-vien/delete/${id}`)
      loadNhanVien()
    } catch (err) {
      console.error(err)
      alert('Không thể xóa nhân viên')
    }
  }
}

// Khi component mounted
onMounted(() => {
  loadNhanVien()
  loadProvinces()
})
</script>

<style scoped>
.container {
  max-width: 1200px;
}
</style>
