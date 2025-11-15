<template>
  <div class="p-4">
    <!-- 🔹 Bộ lọc & thêm sản phẩm -->
    <LocChiTietSanPham @filter="onFilter" @added="onAddedProduct" />

    <!-- 🔹 Bảng sản phẩm chi tiết -->
    <TableChiTietSanPham
      :sanPhamList="displayedSanPham"
      :currentPage.sync="currentPage"
      :perPage="perPage"
      class="mt-4"
      @edit="editProduct"
      @remove="removeProduct"
      @toggleStatus="toggleStatus"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'

import { useRouter } from 'vue-router'
import LocChiTietSanPham from '@/components/chitietsanpham/LocChiTietSanPham.vue'
import TableChiTietSanPham from '@/components/chitietsanpham/TableChiTietSanPham.vue'

const router = useRouter()

// --- Dữ liệu ---
const sanPhamList = ref([]) // danh sách sản phẩm từ API
const newProduct = ref(null) // sản phẩm vừa thêm
const filters = ref({}) // bộ lọc
const search = ref('') // search input
const currentPage = ref(1)
const perPage = ref(10)

// --- Load sản phẩm ---
const fetchProducts = async () => {
  try {
    const res = await axios.get('http://localhost:5000/api/chi-tiet-san-pham')
    sanPhamList.value = res.data
  } catch (err) {
    console.error('❌ Lỗi tải sản phẩm:', err)
  }
}

onMounted(fetchProducts)

// --- Nhận filter từ LocChiTietSanPham ---
const onFilter = (filterValues) => {
  filters.value = filterValues
  currentPage.value = 1
}

// --- Nhận sản phẩm mới từ LocChiTietSanPham ---
const onAddedProduct = (product) => {
  newProduct.value = product
  sanPhamList.value = [product, ...sanPhamList.value]
  currentPage.value = 1
}

// --- Computed danh sách lọc + search ---
const filteredSanPham = computed(() => {
  return sanPhamList.value.filter((item) => {
    const f = filters.value
    // Filter theo bộ lọc
    if (f.ten_san_pham && !item.ten_san_pham.toLowerCase().includes(f.ten_san_pham.toLowerCase()))
      return false
    if (f.chat_lieu && item.chat_lieu !== f.chat_lieu) return false
    if (f.nha_san_xuat && item.nha_san_xuat !== f.nha_san_xuat) return false
    if (f.mau_sac && item.mau_sac !== f.mau_sac) return false
    if (f.kich_co && item.kich_co !== f.kich_co) return false
    if (f.so_luong_tu && item.so_luong < f.so_luong_tu) return false
    if (f.gia_tu && item.gia < f.gia_tu) return false
    if (f.gia_den && item.gia > f.gia_den) return false
    if (f.trang_thai && item.trang_thai !== f.trang_thai) return false
    // Filter theo search
    if (search.value && !item.ten_san_pham.toLowerCase().includes(search.value.toLowerCase()))
      return false
    return true
  })
})

// --- Hiển thị sản phẩm + sản phẩm mới ở đầu ---
const displayedSanPham = computed(() => {
  if (!newProduct.value) return filteredSanPham.value
  return [
    newProduct.value,
    ...filteredSanPham.value.filter((p) => p.id_san_pham !== newProduct.value.id_san_pham),
  ]
})

// --- Hành động bảng ---
const editProduct = (id) => router.push(`/san-pham/sua/${id}`)

const removeProduct = async (id) => {
  if (!confirm('Bạn có chắc muốn xóa sản phẩm này không?')) return
  try {
    await axios.delete(`http://localhost:5000/api/chi-tiet-san-pham/${id}`)
    sanPhamList.value = sanPhamList.value.filter((p) => p.id_san_pham !== id)
    alert('🗑 Xóa thành công!')
  } catch (err) {
    console.error(err)
    alert('❌ Xóa thất bại!')
  }
}

const toggleStatus = async (product) => {
  const oldStatus = product.trang_thai
  product.trang_thai = oldStatus === 'Đang bán' ? 'Ngừng bán' : 'Đang bán'
  try {
    await axios.put(`http://localhost:5000/api/chi-tiet-san-pham/${product.id_san_pham}/status`, {
      trang_thai: product.trang_thai,
    })
  } catch (err) {
    product.trang_thai = oldStatus
    console.error(err)
    alert('❌ Cập nhật trạng thái thất bại!')
  }
}
</script>
