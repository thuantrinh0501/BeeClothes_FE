<template>
  <div class="category-page p-3">
    <!-- Bộ lọc -->
    <LocDanhMuc v-model="filters" @add="openAddModal" @reset="resetFilter" />

    <!-- Bảng danh mục -->
    <TableDanhMuc :danhMuc="filteredDanhMuc" @edit="openEditModal" @detail="openDetailModal" />

    <!-- Modal thêm / sửa -->
    <ThemDanhMuc
      v-if="showModal"
      :category="currentDanhMuc"
      @close="closeModal"
      @save="saveDanhMuc"
    />
    <ChiTietDanhMuc v-if="showDetail" :category="detailDanhMuc" @close="showDetail = false" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'

// Import các component
import LocDanhMuc from '@/components/danhmuc/LocDanhMuc.vue'
import TableDanhMuc from '@/components/danhmuc/TableDanhMuc.vue'
import ThemDanhMuc from '@/components/danhmuc/ThemDanhMuc.vue'
import ChiTietDanhMuc from '@/components/danhmuc/ChiTietDanhMuc.vue'

const danhMuc = ref([])
const showModal = ref(false)
const currentDanhMuc = ref(null)
const filters = ref({
  tenDanhMuc: '',
  maDanhMuc: '',
  trangThai: '',
})

// Lấy token từ localStorage
const token = localStorage.getItem('token')
if (!token) console.warn('❌ Token không tồn tại. Bạn cần đăng nhập!')

// 🟢 Lấy dữ liệu danh mục
const fetchDanhMuc = async () => {
  try {
    const res = await axios.get('http://localhost:5000/api/danh-muc', {
      headers: { Authorization: `Bearer ${token}` } // ✅ Gửi token
    })
    danhMuc.value = res.data
  } catch (err) {
    console.error('❌ Lỗi lấy danh mục:', err)
  }
}
onMounted(fetchDanhMuc)

// 🔍 Lọc danh mục
const filteredDanhMuc = computed(() => {
  return danhMuc.value.filter((d) => {
    const ten = d?.ten_danh_muc?.toLowerCase() || ''
    const ma = d?.ma_danh_muc?.toLowerCase() || ''
    const trangThai = d?.trang_thai?.toString().toLowerCase() || ''

    const tenFilter = filters.value.tenDanhMuc?.toLowerCase() || ''
    const maFilter = filters.value.maDanhMuc?.toLowerCase() || ''
    const trangThaiFilter = filters.value.trangThai?.toLowerCase() || ''

    const tenMatch = ten.includes(tenFilter)
    const maMatch = ma.includes(maFilter)
    const trangThaiMatch = !trangThaiFilter || trangThai === trangThaiFilter

    return tenMatch && maMatch && trangThaiMatch
  })
})

// ➕ Mở modal thêm
const openAddModal = () => {
  currentDanhMuc.value = null
  showModal.value = true
}

// ✏️ Mở modal sửa
const openEditModal = (category) => {
  currentDanhMuc.value = { ...category }
  showModal.value = true
}

// Đóng modal
const closeModal = () => {
  showModal.value = false
}

// Reset bộ lọc
const resetFilter = () => {
  filters.value = { maDanhMuc: '', tenDanhMuc: '', trangThai: '' }
}

// 💾 Thêm / sửa danh mục với token
const saveDanhMuc = async (data) => {
  try {
    if (!data.ma_danh_muc?.trim() || !data.ten_danh_muc?.trim()) {
      alert('❌ Vui lòng nhập đầy đủ Mã và Tên danh mục!')
      return
    }

    const payload = {
      ...data,
      trang_thai: data.trang_thai === 'Đang sử dụng' ? 1 : 0,
    }

    if (data.id) {
      await axios.put(`http://localhost:5000/api/danh-muc/${data.id}`, payload, {
        headers: { Authorization: `Bearer ${token}` } // ✅ Gửi token
      })
      alert('✅ Cập nhật danh mục thành công!')
    } else {
      await axios.post('http://localhost:5000/api/danh-muc', payload, {
        headers: { Authorization: `Bearer ${token}` } // ✅ Gửi token
      })
      alert('✅ Thêm danh mục mới thành công!')
    }

    closeModal()
    fetchDanhMuc()
  } catch (err) {
    console.error('❌ Lỗi lưu danh mục:', err)
  }
}

const showDetail = ref(false)
const detailDanhMuc = ref(null)

const openDetailModal = async (id) => {
  try {
    const res = await axios.get(`http://localhost:5000/api/danh-muc/${id}`, {
      headers: { Authorization: `Bearer ${token}` } // ✅ Gửi token
    })
    detailDanhMuc.value = res.data
    showDetail.value = true
  } catch (err) {
    console.error('❌ Lỗi lấy chi tiết danh mục:', err)
  }
}
</script>


<style scoped>
.category-page {
  background-color: #f8f9fa;
  min-height: 100vh;
}
</style>
