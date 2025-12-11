<template>
  <div class="product-page p-3">
    <!-- Bộ lọc -->
    <LocSanPham
      v-model="filters"
      :filteredProducts="displayedProducts"
      @add="openAddModal"
      @reset="resetFilter"
    />

    <!-- Bảng sản phẩm -->
    <SanPham
      :products="displayedProducts"
      v-model:currentPage="currentPage"
      @edit="openEditModal"
      @delete="deleteProduct"
      @detail="openDetailModal"
    />

    <!-- Modal thêm / sửa sản phẩm -->
    <ThemSanPham
      v-if="showModal"
      :product="currentProduct"
      @close="closeModal"
      @save="onSaveProduct"
    />
    <DeTailSanPham v-if="showDetail" :product="detailSanPham" @close="showDetail = false" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'

import ThemSanPham from '@/components/sanpham/ThemSanPham.vue'
import LocSanPham from '@/components/sanpham/LocSanPham.vue'
import SanPham from '@/components/sanpham/SanPham.vue'
import DeTailSanPham from '@/components/sanpham/DeTailSanPham.vue'

const router = useRouter()

// ================= TOKEN =================
const token = localStorage.getItem('token')
const axiosConfig = {
  headers: { Authorization: `Bearer ${token}` },
}

// ===== STATE =====
const products = ref([])
const showModal = ref(false)
const currentProduct = ref(null)
const filters = ref({
  keyword: '',
  nhaSanXuat: '',
  danhMuc: '',
  kichCo: '',
  trangThai: '',
})
const currentPage = ref(1)
const newProduct = ref(null)
const showDetail = ref(false)
const detailSanPham = ref(null)

// ===== LẤY DỮ LIỆU =====
const fetchProducts = async () => {
  try {
    const res = await axios.get('http://localhost:5000/api/products', axiosConfig)
    products.value = res.data
  } catch (err) {
    console.error(err)
  }
}
onMounted(fetchProducts)

// ===== LỌC SẢN PHẨM =====
const filteredProducts = computed(() => {
  return products.value.filter((p) => {
    const kw = filters.value.keyword?.toLowerCase().trim() || ''
    const matchKeyword =
      !kw ||
      p.ten_san_pham?.toLowerCase().includes(kw) ||
      p.ma_san_pham?.toLowerCase().includes(kw) ||
      p.danh_muc?.toLowerCase().includes(kw) ||
      p.nha_san_xuat?.toLowerCase().includes(kw)

    const matchNhaSX =
      !filters.value.nhaSanXuat ||
      p.nha_san_xuat?.toLowerCase() === filters.value.nhaSanXuat.toLowerCase()

    const matchDanhMuc =
      !filters.value.danhMuc || p.danh_muc?.toLowerCase() === filters.value.danhMuc.toLowerCase()

    const matchTrangThai =
      !filters.value.trangThai ||
      p.trang_thai?.toLowerCase() === filters.value.trangThai.toLowerCase()

    return matchKeyword && matchNhaSX && matchDanhMuc && matchTrangThai
  })
})

// Hiển thị sản phẩm vừa thêm
const displayedProducts = computed(() => {
  if (!newProduct.value) return filteredProducts.value
  return [newProduct.value, ...filteredProducts.value.filter((p) => p.id !== newProduct.value.id)]
})

// ===== THÊM / SỬA / ĐÓNG MODAL =====
const openAddModal = () => {
  currentProduct.value = null
  showModal.value = true
  router.push('/products/add')
}
const openEditModal = (product) => {
  currentProduct.value = { ...product }
  showModal.value = true
  router.push(`/products/edit/${product.id}`)
}
const closeModal = () => {
  showModal.value = false
  currentProduct.value = null
  router.push('/products')
}
const onSaveProduct = (product) => {
  const index = products.value.findIndex((p) => p.id === product.id)
  if (index !== -1) products.value[index] = product
  else {
    newProduct.value = product
    products.value.unshift(product)
    currentPage.value = 1
  }
  closeModal()
}

// ===== XÓA SẢN PHẨM =====
const deleteProduct = async (product) => {
  if (!confirm(`Bạn có chắc muốn xóa "${product.ten_san_pham}"?`)) return
  try {
    await axios.delete(`http://localhost:5000/api/products/${product.id}`, axiosConfig)
    products.value = products.value.filter((p) => p.id !== product.id)
  } catch (err) {
    console.error(err)
  }
}

// ===== HÀM HỖ TRỢ =====
const resetFilter = () => {
  filters.value = { keyword: '', nhaSanXuat: '', danhMuc: '', kichCo: '', trangThai: '' }
}

// ===== XEM CHI TIẾT =====
const openDetailModal = async (id) => {
  try {
    const res = await axios.get(`http://localhost:5000/api/products/chi-tiet-mau/${id}`, axiosConfig)
    detailSanPham.value = res.data
    showDetail.value = true
  } catch (err) {
    console.error(err)
    detailSanPham.value = null
    showDetail.value = false
  }
}
</script>


<style scoped>
.product-page {
  background-color: #f8f9fa;
  min-height: 100vh;
}
</style>
