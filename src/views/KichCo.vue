<template>
  <div class="product-page p-3">
    <!-- Bộ lọc -->
    <LocKichCo v-model="filters" @add="openAddModal" @reset="resetFilter" />

    <!-- Bảng chất liệu -->
    <TableKichCo
      :kichCo="filteredSizes"
      @edit="openEditModal"
      @delete="deleteSize"
      @detail="openDetailModal"
    />

    <!-- Modal thêm / sửa -->
    <ThemKichCo v-if="showModal" :size="currentSize" @close="closeModal" @save="saveSize" />
    <ChiTietKichCo v-if="showDetail" :size="selectedKichCo" @close="closeDetailModal" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import LocKichCo from '@/components/kichco/LocKichCo.vue'
import TableKichCo from '@/components/kichco/TableKichCo.vue'
import ThemKichCo from '@/components/kichco/ThemKichCo.vue'
import ChiTietKichCo from '@/components/kichco/ChiTietKichCo.vue'

const sizes = ref([]) 
const showModal = ref(false)
const currentSize = ref(null)
const filters = ref({
  tenKichCo: '',
  maKichCo: '',
  trangThai: '',
})

// Lấy token từ localStorage
const token = localStorage.getItem('token')
if (!token) console.warn('❌ Token không tồn tại. Bạn cần đăng nhập!')

// Lấy dữ liệu từ API
const fetchSizes = async () => {
  try {
    const res = await axios.get('http://localhost:5000/api/kich-co', {
      headers: { Authorization: `Bearer ${token}` } // ✅ Gửi token
    })
    sizes.value = res.data
  } catch (err) {
    console.error('❌ Lỗi lấy dữ liệu:', err)
  }
}
onMounted(fetchSizes)

// Lọc kích cỡ
const filteredSizes = computed(() => {
  return sizes.value.filter((sz) => {
    const ten = sz?.ten_kich_co?.toLowerCase() || ''
    const ma = sz?.ma_kich_co?.toLowerCase() || ''
    const trangThai = sz?.trang_thai?.toString().toLowerCase() || ''

    const tenFilter = filters.value.tenKichCo?.toLowerCase() || ''
    const maFilter = filters.value.maKichCo?.toLowerCase() || ''
    const trangThaiFilter = filters.value.trangThai?.toLowerCase() || ''

    const tenKichCoMatch = ten.includes(tenFilter)
    const maKichCoMatch = ma.includes(maFilter)
    const trangThaiMatch = !trangThaiFilter || trangThai === trangThaiFilter

    return tenKichCoMatch && maKichCoMatch && trangThaiMatch
  })
})

// Modal và thao tác CRUD
const openAddModal = () => {
  currentSize.value = null
  showModal.value = true
}

const openEditModal = (size) => {
  currentSize.value = { ...size }
  showModal.value = true
}

const closeModal = () => (showModal.value = false)

const resetFilter = () => {
  filters.value = { maKichCo: '', tenKichCo: '', trangThai: '' }
}

const saveSize = async (data) => {
  try {
    if (!data.ma_kich_co?.trim() || !data.ten_kich_co?.trim()) {
      alert('❌ Vui lòng nhập đầy đủ Mã và Tên kích cỡ!')
      return
    }

    const payload = {
      ...data,
      trang_thai: data.trang_thai === 'Đang sử dụng' ? 1 : 0,
    }

    if (data.id) {
      await axios.put(`http://localhost:5000/api/kich-co/${data.id}`, payload, {
        headers: { Authorization: `Bearer ${token}` } // ✅ Gửi token
      })
      alert('✅ Cập nhật kích cỡ thành công!')
    } else {
      await axios.post('http://localhost:5000/api/kich-co', payload, {
        headers: { Authorization: `Bearer ${token}` } // ✅ Gửi token
      })
      alert('✅ Thêm kích cỡ mới thành công!')
    }

    closeModal()
    fetchSizes()
  } catch (err) {
    console.error('❌ Lỗi lưu kích cỡ:', err)
  }
}

const deleteSize = async (id) => {
  if (!confirm('Bạn có chắc muốn xóa kích cỡ này không?')) return
  try {
    await axios.delete(`http://localhost:5000/api/kich-co/${id}`, {
      headers: { Authorization: `Bearer ${token}` } // ✅ Gửi token
    })
    alert('🗑️ Đã xóa kích cỡ thành công!')
    fetchSizes()
  } catch (err) {
    console.error('❌ Lỗi xóa kích cỡ:', err)
  }
}

const showDetail = ref(false)
const selectedKichCo = ref(null)

const openDetailModal = async (id) => {
  try {
    const res = await axios.get(`http://localhost:5000/api/kich-co/${id}`, {
      headers: { Authorization: `Bearer ${token}` } // ✅ Gửi token
    })
    selectedKichCo.value = res.data
    showDetail.value = true
  } catch (err) {
    console.error('❌ Lỗi lấy chi tiết danh mục:', err)
  }
}

const closeDetailModal = () => {
  showDetail.value = false
}
</script>


<style scoped>
.product-page {
  background-color: #f8f9fa;
  min-height: 100vh;
}
</style>
