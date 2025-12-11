<template>
  <div class="product-page p-3">
    <!-- Bộ lọc -->
    <LocChatLieu v-model="filters" @add="openAddModal" @reset="resetFilter" />

    <!-- Bảng chất liệu -->
    <TableChatLieu :materials="filteredMaterials" @edit="openEditModal" @delete="deleteMaterial" />

    <!-- Modal thêm / sửa -->
    <ThemChatLieu
      v-if="showModal"
      :material="currentMaterial"
      @close="closeModal"
      @save="saveMaterial"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import LocChatLieu from '@/components/chatlieu/LocChatLieu.vue'
import TableChatLieu from '@/components/chatlieu/TableChatLieu.vue'
import ThemChatLieu from '@/components/chatlieu/ThemChatLieu.vue'

const materials = ref([])
const showModal = ref(false)
const currentMaterial = ref(null)
const filters = ref({
  tenChatLieu: '',
  maChatLieu: '',
  trangThai: '',
})

// ------------------- LẤY DỮ LIỆU TỪ API -------------------
const fetchMaterials = async () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      alert('❌ Phiên đăng nhập hết hạn! Vui lòng đăng nhập lại.')
      return
    }

    const res = await axios.get('http://localhost:5000/api/chat-lieu', {
      headers: { Authorization: `Bearer ${token}` },
    })
    materials.value = res.data
  } catch (err) {
    console.error('❌ Lỗi lấy dữ liệu:', err)
  }
}
onMounted(fetchMaterials)

// ------------------- LỌC DỮ LIỆU -------------------
const filteredMaterials = computed(() => {
  return materials.value.filter((m) => {
    const ten = m?.ten_chat_lieu?.toLowerCase() || ''
    const ma = m?.ma_chat_lieu?.toLowerCase() || ''
    const trangThai = m?.trang_thai?.toString().toLowerCase() || ''

    const tenFilter = filters.value.tenChatLieu?.toLowerCase() || ''
    const maFilter = filters.value.maChatLieu?.toLowerCase() || ''
    const trangThaiFilter = filters.value.trangThai?.toLowerCase() || ''

    const tenChatLieuMatch = ten.includes(tenFilter)
    const maChatLieuMatch = ma.includes(maFilter)
    const trangThaiMatch = !trangThaiFilter || trangThai === trangThaiFilter

    return tenChatLieuMatch && maChatLieuMatch && trangThaiMatch
  })
})

// ------------------- MODAL -------------------
const openAddModal = () => {
  currentMaterial.value = null
  showModal.value = true
}

const openEditModal = (material) => {
  currentMaterial.value = { ...material }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
}

const resetFilter = () => {
  filters.value = { maChatLieu: '', tenChatLieu: '', trangThai: '' }
}

// ------------------- LƯU / CẬP NHẬT -------------------
const saveMaterial = async (data) => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      alert('❌ Phiên đăng nhập hết hạn! Vui lòng đăng nhập lại.')
      return
    }

    if (!data.ma_chat_lieu?.trim() || !data.ten_chat_lieu?.trim()) {
      alert('❌ Vui lòng nhập đầy đủ Mã và Tên chất liệu!')
      return
    }

    const payload = {
      ...data,
      trang_thai: data.trang_thai === 'Đang sử dụng' ? 1 : 0,
    }

    if (data.id) {
      await axios.put(`http://localhost:5000/api/chat-lieu/${data.id}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      })
      alert('✅ Cập nhật chất liệu thành công!')
    } else {
      await axios.post('http://localhost:5000/api/chat-lieu', payload, {
        headers: { Authorization: `Bearer ${token}` },
      })
      alert('✅ Thêm chất liệu mới thành công!')
    }

    closeModal()
    fetchMaterials()
  } catch (err) {
    console.error('❌ Lỗi lưu chất liệu:', err)
  }
}

// ------------------- XÓA -------------------
const deleteMaterial = async (id) => {
  if (!confirm('Bạn có chắc muốn xóa chất liệu này không?')) return
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      alert('❌ Phiên đăng nhập hết hạn! Vui lòng đăng nhập lại.')
      return
    }

    await axios.delete(`http://localhost:5000/api/chat-lieu/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    alert('🗑️ Đã xóa chất liệu thành công!')
    fetchMaterials()
  } catch (err) {
    console.error('❌ Lỗi xóa chất liệu:', err)
  }
}
</script>


<style scoped>
.product-page {
  background-color: #f8f9fa;
  min-height: 100vh;
}
</style>
