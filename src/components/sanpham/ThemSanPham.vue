<template>
  <div class="them-page p-3">
    <h4 class="fw-bold mb-3">➕ Thêm sản phẩm mới</h4>

    <div class="card p-4 shadow-sm">
      <div class="row g-3">
        <!-- 🔹 Tên sản phẩm -->
        <div class="col-md-6">
          <label class="form-label fw-semibold">Tên sản phẩm</label>
          <div class="d-flex gap-2">
            <select v-model="form.san_pham" class="form-select" :disabled="isEmployee">
              <option value="">-- Chọn Sản Phẩm --</option>
              <option v-for="item in sanPhamOptions" :key="item.id" :value="item.ten_san_pham">
                {{ item.ten_san_pham }}
              </option>
            </select>
            <button
              v-if="!isEmployee"
              type="button"
              class="btn btn-warning"
              @click="openModal('products')"
            >
              ➕
            </button>
          </div>
        </div>

        <!-- 🔹 Danh mục -->
        <div class="col-md-6">
          <label class="form-label fw-semibold">Danh mục</label>
          <div class="d-flex gap-2">
            <select v-model="form.danh_muc" class="form-select" :disabled="isEmployee">
              <option value="">-- Chọn danh mục --</option>
              <option v-for="i in danhMucOptions" :key="i.id" :value="i.ten_danh_muc">
                {{ i.ten_danh_muc }}
              </option>
            </select>
            <button
              v-if="!isEmployee"
              type="button"
              class="btn btn-warning"
              @click="openModal('danh-muc')"
            >
              ➕
            </button>
          </div>
        </div>

        <!-- 🔹 Chất liệu -->
        <div class="col-md-6">
          <label class="form-label fw-semibold">Chất liệu</label>
          <div class="d-flex gap-2">
            <select v-model="form.chat_lieu" class="form-select" :disabled="isEmployee">
              <option value="">-- Chọn chất liệu --</option>
              <option v-for="i in chatLieuOptions" :key="i.id" :value="i.ten_chat_lieu">
                {{ i.ten_chat_lieu }}
              </option>
            </select>
            <button
              v-if="!isEmployee"
              type="button"
              class="btn btn-warning"
              @click="openModal('chat-lieu')"
            >
              ➕
            </button>
          </div>
        </div>

        <!-- 🔹 Nhà sản xuất -->
        <div class="col-md-6">
          <label class="form-label fw-semibold">Nhà sản xuất</label>
          <div class="d-flex gap-2">
            <select v-model="form.nha_san_xuat" class="form-select" :disabled="isEmployee">
              <option value="">-- Chọn nhà sản xuất --</option>
              <option v-for="i in nhaSanXuatOptions" :key="i.id" :value="i.ten_nha_san_xuat">
                {{ i.ten_nha_san_xuat }}
              </option>
            </select>
            <button
              v-if="!isEmployee"
              type="button"
              class="btn btn-warning"
              @click="openModal('nha-san-xuat')"
            >
              ➕
            </button>
          </div>
        </div>

        <!-- 🔹 Màu sắc -->
        <div class="col-md-6">
          <label class="form-label fw-semibold">Màu sắc</label>
          <div>
            <multiselect
              v-model="form.mau_sac"
              :options="mauSacOptions"
              :multiple="true"
              placeholder="Chọn màu sắc..."
              label="ten_mau_sac"
              track-by="ten_mau_sac"
              :disabled="isEmployee"
            >
              <template #option="{ option }">
                <span
                  :style="{
                    display: 'inline-block',
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    backgroundColor: colorMap[option.ten_mau_sac] || '#fff',
                    marginRight: '6px',
                    border: '1px solid #ccc',
                  }"
                ></span>
                {{ option.ten_mau_sac }}
              </template>
              <template #tag="{ option, remove }">
                <span
                  class="multiselect__tag"
                  :style="{
                    backgroundColor: colorMap[option.ten_mau_sac] || '#eee',
                    color: getTextColor(option.ten_mau_sac),
                  }"
                >
                  <span
                    :style="{
                      display: 'inline-block',
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      backgroundColor: colorMap[option.ten_mau_sac] || '#eee',
                      marginRight: '4px',
                    }"
                  ></span>
                  {{ option.ten_mau_sac }}
                  <i v-if="!isEmployee" class="multiselect__tag-icon" @click="remove(option)"></i>
                </span>
              </template>
            </multiselect>
          </div>
          <button
            v-if="!isEmployee"
            type="button"
            class="btn btn-warning mt-2"
            @click="openModal('mau-sac')"
          >
            ➕
          </button>
        </div>

        <!-- 🔹 Kích cỡ -->
        <div class="col-md-6">
          <label class="form-label fw-semibold">Kích cỡ</label>
          <div class="d-flex gap-2">
            <multiselect
              v-model="form.kich_co"
              :options="kichCoOptions.map((k) => k.ten_kich_co)"
              :multiple="true"
              placeholder="Chọn kích cỡ..."
              :disabled="isEmployee"
            />
            <button
              v-if="!isEmployee"
              type="button"
              class="btn btn-warning"
              @click="openModal('kich-co')"
            >
              ➕
            </button>
          </div>
        </div>
      </div>

      <!-- 🔹 Danh sách biến thể -->
      <div v-if="sanPhamChiTiet.length" class="mt-4">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <h5 class="fw-bold mb-0">📦 Danh sách biến thể</h5>
          <button
            v-if="!isEmployee"
            class="btn btn-outline-danger btn-sm"
            :disabled="!selectedItems.length"
            @click="xoaNhieu"
          >
            🗑 Xóa đã chọn ({{ selectedItems.length }})
          </button>
        </div>

        <div
          v-if="selectedItems.length && !isEmployee"
          class="d-flex align-items-center justify-content-end gap-2 mb-3"
        >
          <input
            type="number"
            v-model.number="bulkPrice"
            class="form-control w-auto"
            placeholder="Nhập giá mới"
          />
          <button class="btn btn-outline-secondary btn-sm" @click="applyBulkPrice">Sửa giá</button>
          <input
            type="number"
            v-model.number="bulkQuantity"
            class="form-control w-auto"
            placeholder="Nhập SL mới"
          />
          <button class="btn btn-outline-secondary btn-sm" @click="applyBulkQuantity">
            Sửa số lượng
          </button>
        </div>

        <table class="table table-bordered align-middle text-center">
          <thead class="table-light">
            <tr>
              <th>
                <input
                  type="checkbox"
                  :checked="isAllSelected"
                  :indeterminate="isIndeterminate"
                  @change="toggleSelectAll"
                  :disabled="isEmployee"
                />
              </th>
              <th>STT</th>
              <th>Tên biến thể</th>
              <th>Giá (VNĐ)</th>
              <th>Số lượng</th>
              <th>Ảnh</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(item, index) in sanPhamChiTiet"
              :key="index"
              :class="{ 'table-secondary': selectedItems.includes(index) }"
            >
              <td><input type="checkbox" v-model="selectedItems" :value="index" :disabled="isEmployee" /></td>
              <td>{{ index + 1 }}</td>
              <td>{{ item.ten }}</td>
              <td><input type="number" v-model.number="item.gia" class="form-control" min="0" :disabled="isEmployee" /></td>
              <td><input type="number" v-model.number="item.so_luong" class="form-control" min="0" :disabled="isEmployee" /></td>
              <td>
                <div class="d-flex flex-column align-items-center">
                  <input type="file" accept="image/*" @change="uploadImage($event, index)" :disabled="isEmployee" />
                  <div v-if="item.preview" class="mt-2 position-relative">
                    <img
                      :src="item.preview"
                      class="border rounded"
                      width="70"
                      height="70"
                      style="object-fit: cover"
                    />
                    <button
                      v-if="!isEmployee"
                      class="btn btn-sm btn-danger position-absolute top-0 end-0 translate-middle"
                      @click="removeImage(index)"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              </td>
              <td>
                <button
                  v-if="!isEmployee"
                  class="btn btn-sm btn-outline-danger"
                  @click="removeChiTiet(index)"
                >
                  🗑
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="text-end mt-3" v-if="!isEmployee">
        <button class="btn btn-warning px-4" @click="save">💾 Lưu</button>
        <button class="btn btn-secondary" @click="resetForm">🔄 Reset</button>
      </div>

      <!-- Modal Thêm nhanh -->
      <div class="modal fade" id="quickAddModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog">
          <div class="modal-content p-3">
            <div class="modal-header">
              <h5 class="modal-title">Thêm nhanh {{ modalLabel[typeToAdd] }}</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <input v-model="quickAddName" class="form-control" placeholder="Nhập tên mới..." :disabled="isEmployee" />
            </div>
            <div class="modal-footer">
              <button class="btn btn-secondary" data-bs-dismiss="modal">Hủy</button>
              <button v-if="!isEmployee" class="btn btn-primary" @click="submitQuickAdd">Lưu</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, inject } from 'vue'
import axios from '@/config/axios'
import Multiselect from 'vue-multiselect'
import 'vue-multiselect/dist/vue-multiselect.css'
import * as bootstrap from 'bootstrap'
import { useRouter } from 'vue-router'
import QRCode from 'qrcode'
import Swal from 'sweetalert2'
import { useToast } from 'vue-toastification'
const toast = useToast()
const router = useRouter()
const currentProductId = inject('currentProductId', ref(null))

// ✅ Lấy token từ localStorage
const getAuthToken = () => {
  return localStorage.getItem('token') || sessionStorage.getItem('token') || ''
}

// ✅ Tạo config header với token
const getAuthHeaders = () => {
  const token = getAuthToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

const form = ref({
  san_pham: '',
  danh_muc: '',
  chat_lieu: '',
  nha_san_xuat: '',
  mau_sac: [],
  kich_co: [],
})
const sanPhamChiTiet = ref([])
const sanPhamOptions = ref([])
const danhMucOptions = ref([])
const chatLieuOptions = ref([])
const nhaSanXuatOptions = ref([])
const mauSacOptions = ref([])
const kichCoOptions = ref([])
const selectedItems = ref([])
const bulkPrice = ref(null)
const bulkQuantity = ref(null)

const colorMap = {
  Đen: '#000000',
  Trắng: '#ffffff',
  'Xanh navy': '#001f3f',
  Xám: '#808080',
  Đỏ: '#ff0000',
  'Xanh lá': '#008000',
  Vàng: '#ffff00',
  Hồng: '#ff69b4',
  Be: '#f5f5dc',
  Nâu: '#8b4513',
}
const getTextColor = (colorName) => {
  const hex = colorMap[colorName] || '#fff'
  const bigint = parseInt(hex.replace('#', ''), 16)
  const r = (bigint >> 16) & 255,
    g = (bigint >> 8) & 255,
    b = bigint & 255
  const brightness = (r * 299 + g * 587 + b * 114) / 1000
  return brightness > 125 ? '#000' : '#fff'
}

onMounted(() => loadAll())

async function loadAll() {
  try {
    const headers = getAuthHeaders() // ✅ Lấy token header
    
    const [sp, dm, cl, nsx, ms, kc] = await Promise.all([
      axios.get('http://localhost:5000/api/products', { headers }),
      axios.get('http://localhost:5000/api/danh-muc', { headers }),
      axios.get('http://localhost:5000/api/chat-lieu', { headers }),
      axios.get('http://localhost:5000/api/nha-san-xuat', { headers }),
      axios.get('http://localhost:5000/api/mau-sac', { headers }),
      axios.get('http://localhost:5000/api/kich-co', { headers }),
    ])

    console.log('📦 Dữ liệu sản phẩm:', sp.data)
    console.log('📂 Dữ liệu danh mục:', dm.data)
    console.log('🎨 Dữ liệu màu sắc:', ms.data)
    console.log('📏 Dữ liệu kích cỡ:', kc.data)

    const activeFilter = (x) =>
      x.trang_thai === 1 ||
      x.trang_thai === '1' ||
      x.trang_thai === 'Đang sử dụng' ||
      x.trang_thai === true ||
      x.trang_thai === 'Còn Hàng'

    sanPhamOptions.value = sp.data
      .filter(activeFilter)
      .filter(
        (item, index, self) =>
          index === self.findIndex((t) => t.ten_san_pham === item.ten_san_pham),
      )
    danhMucOptions.value = dm.data.filter(activeFilter)
    chatLieuOptions.value = cl.data.filter(activeFilter)
    nhaSanXuatOptions.value = nsx.data.filter(activeFilter)
    mauSacOptions.value = ms.data.filter(activeFilter)
    kichCoOptions.value = kc.data.filter(activeFilter)
  } catch (e) {
    console.error('❌ Lỗi load dữ liệu:', e)
  }
}

watch(
  form,
  () => {
    if (form.value.san_pham && form.value.mau_sac.length && form.value.kich_co.length)
      taoSanPhamChiTiet()
  },
  { deep: true },
)

function taoSanPhamChiTiet() {
  sanPhamChiTiet.value = []
  form.value.mau_sac.forEach((mau) => {
    form.value.kich_co.forEach((kich) => {
      sanPhamChiTiet.value.push({
        ten: `${form.value.san_pham} [${mau.ten_mau_sac || mau} - ${kich}]`,
        gia: 0,
        so_luong: 0,
        anh: null,
        preview: null,
        trang_thai: 1,
      })
    })
  })
}

const quickAddName = ref('')
const typeToAdd = ref('')
const modalInstance = ref(null)
const modalLabel = {
  products: 'Sản phẩm',
  'danh-muc': 'Danh mục',
  'chat-lieu': 'Chất liệu',
  'nha-san-xuat': 'Nhà sản xuất',
  'mau-sac': 'Màu sắc',
  'kich-co': 'Kích cỡ',
}

const isAllSelected = computed(() => selectedItems.value.length === sanPhamChiTiet.value.length)
const isIndeterminate = computed(
  () => selectedItems.value.length > 0 && selectedItems.value.length < sanPhamChiTiet.value.length,
)
const toggleSelectAll = (e) => {
  selectedItems.value = e.target.checked ? sanPhamChiTiet.value.map((_, i) => i) : []
}

const applyBulkPrice = () => {
  if (bulkPrice.value != null)
    selectedItems.value.forEach((i) => (sanPhamChiTiet.value[i].gia = bulkPrice.value))
}
const applyBulkQuantity = () => {
  if (bulkQuantity.value != null)
    selectedItems.value.forEach((i) => (sanPhamChiTiet.value[i].so_luong = bulkQuantity.value))
}

const xoaNhieu = () => {
  sanPhamChiTiet.value = sanPhamChiTiet.value.filter((_, i) => !selectedItems.value.includes(i))
  selectedItems.value = []
}
function openModal(type) {
  typeToAdd.value = type
  quickAddName.value = ''
  const modalEl = document.getElementById('quickAddModal')
  modalInstance.value = new bootstrap.Modal(modalEl)
  modalInstance.value.show()
}

function uploadImage(e, index) {
  const file = e.target.files[0]
  if (!file) return
  sanPhamChiTiet.value[index].anh = file
  const reader = new FileReader()
  reader.onload = (ev) => (sanPhamChiTiet.value[index].preview = ev.target.result)
  reader.readAsDataURL(file)
}

function removeImage(index) {
  sanPhamChiTiet.value[index].anh = null
  sanPhamChiTiet.value[index].preview = null
}

function removeChiTiet(index) {
  sanPhamChiTiet.value.splice(index, 1)
}

const resetForm = () => {
  form.value = {
    san_pham: '',
    danh_muc: '',
    chat_lieu: '',
    nha_san_xuat: '',
    mau_sac: [],
    kich_co: [],
  }
  sanPhamChiTiet.value = []
  selectedItems.value = []
  bulkPrice.value = null
  bulkQuantity.value = null
}

async function submitQuickAdd() {
  if (!quickAddName.value || !quickAddName.value.trim()) {
    toast('warning', '⚠️ Vui lòng nhập tên hợp lệ!')
    return
  }

  const apiMap = {
    products: { url: 'products', field: 'tenSanPham', data: sanPhamOptions },
    'danh-muc': { url: 'danh-muc', field: 'tenDanhMuc', data: danhMucOptions },
    'chat-lieu': { url: 'chat-lieu', field: 'tenChatLieu', data: chatLieuOptions },
    'nha-san-xuat': { url: 'nha-san-xuat', field: 'tenNhaSanXuat', data: nhaSanXuatOptions },
    'mau-sac': { url: 'mau-sac', field: 'tenMauSac', data: mauSacOptions },
    'kich-co': { url: 'kich-co', field: 'tenKichCo', data: kichCoOptions },
  }

  const api = apiMap[typeToAdd.value]
  if (!api) {
    toast('error', '❌ Không xác định được loại dữ liệu cần thêm!')
    return
  }

  const isDuplicate = (api.data.value || []).some((item) => {
    const name = quickAddName.value.trim().toLowerCase()
    switch (typeToAdd.value) {
      case 'products':
        return (item.ten_san_pham || item.tenSanPham || '').trim().toLowerCase() === name
      case 'danh-muc':
        return (item.ten_danh_muc || item.tenDanhMuc || '').trim().toLowerCase() === name
      case 'nha-san-xuat':
        return (item.ten_nha_san_xuat || item.tenNhaSanXuat || '').trim().toLowerCase() === name
      case 'chat-lieu':
        return (item.ten_chat_lieu || item.tenChatLieu || '').trim().toLowerCase() === name
      case 'mau-sac':
        return (item.ten_mau_sac || item.tenMauSac || '').trim().toLowerCase() === name
      case 'kich-co':
        return (item.ten_kich_co || item.tenKichCo || '').trim().toLowerCase() === name
      default:
        return false
    }
  })

  if (isDuplicate) {
    toast('error', `❌ ${modalLabel[typeToAdd.value]} đã tồn tại!`)
    return
  }

  let url = `http://localhost:5000/api/${api.url}`
  if (typeToAdd.value === 'products') url += '/quick-add'

  try {
    const headers = getAuthHeaders() // ✅ Lấy token header
    
    const res = await axios.post(url, {
      [api.field]: quickAddName.value.trim(),
    }, { headers })

    modalInstance.value.hide()
    toast.success('✅ Đã thêm ' + modalLabel[typeToAdd.value] + ' thành công!')

    await loadAll()

    switch (typeToAdd.value) {
      case 'products':
        form.value.san_pham = quickAddName.value
        break
      case 'danh-muc':
        form.value.danh_muc = quickAddName.value
        break
      case 'chat-lieu':
        form.value.chat_lieu = quickAddName.value
        break
      case 'nha-san-xuat':
        form.value.nha_san_xuat = quickAddName.value
        break
      case 'mau-sac':
        form.value.mau_sac.push({ ten_mau_sac: quickAddName.value })
        break
      case 'kich-co':
        form.value.kich_co.push(quickAddName.value)
        break
    }
  } catch (err) {
    console.error('❌ Lỗi thêm nhanh:', err)
    toast('error', '❌ Không thể thêm nhanh dữ liệu! ' + (err.response?.data?.message || ''))
  }
}

async function save() {
  if (!form.value.san_pham) return toast('warning', '⚠️ Nhập tên sản phẩm!')
  if (!sanPhamChiTiet.value.length) return toast('warning', '⚠️ Tạo ít nhất 1 biến thể!')

  const confirmAdd = await Swal.fire({
    title: 'Xác nhận',
    text: 'Bạn có chắc chắn muốn thêm sản phẩm này không?',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Đồng ý',
    cancelButtonText: 'Hủy',
    confirmButtonColor: '#f59e0b',
    cancelButtonColor: '#6b7280',
  })

  if (!confirmAdd.isConfirmed) return

  try {
    const formData = new FormData()

    formData.append('ten_san_pham', form.value.san_pham)
    formData.append('danh_muc', form.value.danh_muc)
    formData.append('chat_lieu', form.value.chat_lieu)
    formData.append('nha_san_xuat', form.value.nha_san_xuat)

    const bienTheData = sanPhamChiTiet.value.map((item) => ({
      ten: item.ten,
      gia: item.gia,
      soLuong: item.so_luong,
      giaBan: item.giaBan || item.gia,
      trangThai: item.trang_thai,
    }))
    formData.append('bien_the', JSON.stringify(bienTheData))

    sanPhamChiTiet.value.forEach((item, index) => {
      if (item.anh instanceof File) {
        formData.append('images', item.anh)
      }
    })

    const headers = getAuthHeaders() // ✅ Lấy token header
    
    const res = await axios.post('http://localhost:5000/api/products', formData, {
      headers: {
        ...headers,
        'Content-Type': 'multipart/form-data'
      },
    })

    if (res.data && res.data.id) {
      toast('success', '✅ Thêm sản phẩm thành công!')
      router.push({ name: 'Biến thể sản phẩm theo sản phẩm', params: { id: res.data.id } })
    } else {
      console.error('Phản hồi backend:', res.data)
      toast('error', '❌ Backend không trả về ID sản phẩm!')
    }
  } catch (err) {
    console.error('❌ Lỗi lưu sản phẩm:', err)
    if (err.response) {
      console.error('Backend response:', err.response.data)
      toast('error', '❌ Không thể lưu sản phẩm!')
    } else {
      toast('error', '❌ Không thể lưu sản phẩm! Kiểm tra console để biết chi tiết.')
    }
  }
}
</script>


<style scoped>
.them-page {
  background-color: #f8f9fa;
  min-height: 100vh;
}
.table th {
  background-color: #c5ce13;
}
</style>
