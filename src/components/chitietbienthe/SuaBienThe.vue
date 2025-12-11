<template>
  <div class="edit-overlay">
    <div class="card shadow-lg p-4 border-0 edit-modal">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h5 class="fw-bold">Cập nhật biến thể</h5>
        <button class="btn-close" @click="close" />
      </div>

      <div v-if="variant && optionsLoaded" class="row g-3">
        <!-- Ảnh + QR -->
        <div class="col-md-4 text-center">
          <label class="form-label fw-semibold mb-2">Hình ảnh sản phẩm</label>

          <div class="d-flex flex-wrap justify-content-center gap-2">
            <!-- Ảnh hiện tại -->
            <div
              v-if="variant.anh"
              class="position-relative border rounded overflow-hidden"
              style="width: 100px; height: 100px"
            >
              <img :src="variant.anh" alt="Ảnh sản phẩm" class="w-100 h-100 object-fit-cover" />

              <!-- Chỉ QUẢN LÝ được xóa ảnh -->
              <button
                v-if="auth.isQuanLy"
                class="btn btn-sm btn-danger position-absolute top-0 end-0 m-1 p-1"
                title="Xóa ảnh"
                @click="removeImage"
              >
                <i class="bi bi-trash"></i>
              </button>
            </div>

            <!-- Chỉ QUẢN LÝ được thêm ảnh -->
            <label
              v-if="auth.isQuanLy"
              for="uploadAnh"
              class="border rounded d-flex flex-column align-items-center justify-content-center"
              style="width: 100px; height: 100px; cursor: pointer; border-style: dashed"
            >
              <span class="fs-4 text-muted">+</span>
              <small class="text-muted">Thêm</small>
            </label>
            <input
              v-if="auth.isQuanLy"
              id="uploadAnh"
              type="file"
              accept="image/*"
              @change="handleImageChange"
              hidden
            />
          </div>

          <div v-if="variant.qr" class="mt-3 text-center">
            <h6 class="fw-semibold">Mã QR:</h6>
            <img :src="variant.qr" width="120" height="120" class="border rounded shadow-sm" />
            <div class="mt-2">
              <button class="btn btn-warning btn-sm" @click="downloadQR">
                <i class="bi bi-download me-1"></i> Tải mã QR
              </button>
            </div>
          </div>
        </div>

        <div class="col-md-8">
          <!-- Tên sản phẩm (luôn disabled) -->
          <div class="mb-3">
            <label class="form-label fw-semibold">Tên sản phẩm</label>
            <input v-model="variant.ten_san_pham" class="form-control" disabled />
          </div>

          <!-- Giá và số lượng -->
          <div class="row g-3 mb-3">
            <div class="col-md-6">
              <label class="form-label fw-semibold">Giá bán</label>
              <input
                v-model.number="variant.gia_ban"
                type="number"
                class="form-control"
                :disabled="!auth.isQuanLy"
              />
            </div>
            <div class="col-md-6">
              <label class="form-label fw-semibold">Số lượng</label>
              <input
                v-model.number="variant.so_luong"
                type="number"
                class="form-control"
                :disabled="!auth.isQuanLy"
              />
            </div>
          </div>

          <!-- Trạng thái + Màu sắc -->
          <div class="row g-3 mb-3">
            <div class="col-md-6 d-flex align-items-center gap-3">
              <label class="form-label fw-semibold mb-0">Trạng thái</label>
              <div class="form-check form-switch">
                <input
                  class="form-check-input"
                  type="checkbox"
                  v-model.number="variant.trang_thai_num"
                  :true-value="1"
                  :false-value="0"
                  :disabled="!auth.isQuanLy"
                />
                <label class="form-check-label">
                  {{ variant.trang_thai_num === 1 ? 'Còn hàng' : 'Hết hàng' }}
                </label>
              </div>
            </div>

            <div class="col-md-6">
              <label class="form-label fw-semibold">Màu sắc</label>
              <multiselect
                v-model="variant.mau_sac"
                :options="mauSacOptions"
                :multiple="false"
                track-by="id"
                label="ten_mau_sac"
                placeholder="Chọn màu sắc..."
                :disabled="!auth.isQuanLy"
              >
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
                    <i class="multiselect__tag-icon" @click="remove(option)"></i>
                  </span>
                </template>

                <template #option="{ option }">
                  <span :style="{ display: 'inline-flex', alignItems: 'center', gap: '6px' }">
                    <span
                      :style="{
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        backgroundColor: colorMap[option.ten_mau_sac] || '#fff',
                        border: '1px solid #ccc',
                      }"
                    ></span>
                    {{ option.ten_mau_sac }}
                  </span>
                </template>
              </multiselect>
            </div>
          </div>

          <!-- Kích cỡ và danh mục -->
          <div class="row g-3 mb-3">
            <div class="col-md-6">
              <label class="form-label fw-semibold">Kích cỡ</label>
              <multiselect
                v-model="variant.kich_co"
                :options="kichCoOptions"
                :multiple="false"
                track-by="id"
                label="ten_kich_co"
                placeholder="Chọn kích cỡ..."
                :disabled="!auth.isQuanLy"
              />
            </div>
            <div class="col-md-6">
              <label class="form-label fw-semibold">Danh mục</label>
              <select v-model="variant.id_danh_muc" class="form-select" :disabled="!auth.isQuanLy">
                <option value="">-- Chọn danh mục --</option>
                <option v-for="i in danhMucOptions" :key="i.id" :value="i.id">
                  {{ i.ten_danh_muc }}
                </option>
              </select>
            </div>
          </div>

          <!-- Nhà sản xuất và chất liệu -->
          <div class="row g-3 mb-3">
            <div class="col-md-6">
              <label class="form-label fw-semibold">Nhà sản xuất</label>
              <select v-model="variant.id_nha_san_xuat" class="form-select" :disabled="!auth.isQuanLy">
                <option value="">-- Chọn NSX --</option>
                <option v-for="i in nhaSanXuatOptions" :key="i.id" :value="i.id">
                  {{ i.ten_nha_san_xuat }}
                </option>
              </select>
            </div>
            <div class="col-md-6">
              <label class="form-label fw-semibold">Chất liệu</label>
              <select v-model="variant.id_chat_lieu" class="form-select" :disabled="!auth.isQuanLy">
                <option value="">-- Chọn chất liệu --</option>
                <option v-for="i in chatLieuOptions" :key="i.id" :value="i.id">
                  {{ i.ten_chat_lieu }}
                </option>
              </select>
            </div>
          </div>

          <!-- Nút hành động -->
          <div class="mt-4 d-flex gap-2">
            <!-- Chỉ QUẢN LÝ mới thấy nút Lưu -->
            <button v-if="auth.isQuanLy" class="btn btn-warning" @click="updateVariant">
              Lưu thay đổi
            </button>

            <!-- Nhân viên chỉ được đóng -->
            <button class="btn btn-secondary" @click="close">Đóng</button>

            <!-- Thông báo cho nhân viên -->
            <div v-if="!auth.isQuanLy" class="text-danger fw-semibold ms-3 d-flex align-items-center">
              <i class="bi bi-shield-lock me-2"></i>
              Bạn không có quyền chỉnh sửa biến thể
            </div>
          </div>
        </div>
      </div>

      <div v-else class="text-center py-4 text-muted">Đang tải dữ liệu...</div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, defineProps, getCurrentInstance, onMounted } from 'vue'
import axios from '@/config/axios.js' // ✅ SỬ DỤNG AXIOS CONFIG
import Multiselect from 'vue-multiselect'
import 'vue-multiselect/dist/vue-multiselect.css'
import QRCode from 'qrcode'
import { useAuthStore } from '@/stores/auth'
import { useToast } from 'vue-toastification'
import rawAxios from 'axios'


const auth = useAuthStore()
const toast = useToast()

// ✅ BỎ INTERCEPTOR (đã có trong Axios.js)
// =============================
// LOGIC CHUNG
// =============================
const props = defineProps({ variantData: { type: Object, required: true } })
const { emit } = getCurrentInstance()

const variant = ref({})
const optionsLoaded = ref(false)

const danhMucOptions = ref([])
const chatLieuOptions = ref([])
const nhaSanXuatOptions = ref([])
const mauSacOptions = ref([])
const kichCoOptions = ref([])

const loadOptions = async () => {
  try {
    // ✅ SỬ DỤNG AXIOS CONFIG - tự động thêm baseURL
    const [dm, cl, nsx, ms, kc] = await Promise.all([
      axios.get('/danh-muc'),
      axios.get('/chat-lieu'),
      axios.get('/nha-san-xuat'),
      axios.get('/mau-sac'),
      axios.get('/kich-co'),
    ])

    danhMucOptions.value = dm.data
    chatLieuOptions.value = cl.data
    nhaSanXuatOptions.value = nsx.data
    mauSacOptions.value = ms.data
    kichCoOptions.value = kc.data
    optionsLoaded.value = true
  } catch (err) {
    console.error('Lỗi load options:', err)
    toast.error('Không tải được dữ liệu danh mục')
  }
}

onMounted(loadOptions)

watch(
  [() => props.variantData, optionsLoaded],
  ([v, loaded]) => {
    if (!v || !loaded) return

    const copy = { ...v }
    copy.anh = v.duong_dan_anh?.trim() || null
    copy.qr = v.qr?.trim() || null
    copy.trang_thai_num = v.trang_thai === 'Còn hàng' ? 1 : 0

    copy.mau_sac = v.ten_mau_sac ? [{ id: v.id_mau_sac, ten_mau_sac: v.ten_mau_sac }] : []
    copy.kich_co = v.ten_kich_co ? [{ id: v.id_kich_co, ten_kich_co: v.ten_kich_co }] : []

    copy.id_danh_muc = danhMucOptions.value.find(o => o.ten_danh_muc === v.ten_danh_muc)?.id || ''
    copy.id_nha_san_xuat = nhaSanXuatOptions.value.find(o => o.ten_nha_san_xuat === v.ten_nha_san_xuat)?.id || ''
    copy.id_chat_lieu = chatLieuOptions.value.find(o => o.ten_chat_lieu === v.ten_chat_lieu)?.id || ''

    variant.value = copy
  },
  { immediate: true, deep: true }
)

const close = () => emit('close')

const updateVariant = async () => {
  if (!auth.isQuanLy) {
    toast.error('Bạn không có quyền cập nhật biến thể!')
    return
  }

  try {
    // ===============================
    // 1. UPLOAD ẢNH → CLOUDINARY
    // ===============================
    if (variant.value.imageFile) {
      const cloudForm = new FormData()
      cloudForm.append('file', variant.value.imageFile)
      cloudForm.append('upload_preset', 'upload-img')

      // ❗ Dùng axios gốc để tránh chèn Authorization
      const cloudRes = await rawAxios.post(
        'https://api.cloudinary.com/v1_1/dirgswwyk/image/upload',
        cloudForm
      )

      variant.value.anh = cloudRes.data.secure_url
    }

    // ===============================
    // 2. TẠO + UPLOAD QR CODE
    // ===============================
    const qrData = `https://shop.com/variant/${variant.value.id}`
    const qrDataUrl = await QRCode.toDataURL(qrData)

    const qrBlob = await (await fetch(qrDataUrl)).blob()
    const qrForm = new FormData()
    qrForm.append('file', qrBlob)
    qrForm.append('upload_preset', 'upload-img')

    const qrRes = await rawAxios.post(
      'https://api.cloudinary.com/v1_1/dirgswwyk/image/upload',
      qrForm
    )

    variant.value.qr = qrRes.data.secure_url

    // ===============================
    // 3. PAYLOAD GỬI BACKEND
    // ===============================
    const payload = {
      tenSanPham: variant.value.ten_san_pham,
      tenDanhMuc: variant.value.ten_danh_muc,
      tenNhaSanXuat: variant.value.ten_nha_san_xuat,
      tenChatLieu: variant.value.ten_chat_lieu,
      tenMauSac: variant.value.mau_sac?.[0]?.ten_mau_sac || null,
      tenKichCo: variant.value.kich_co?.[0]?.ten_kich_co || null,
      soLuong: variant.value.so_luong,
      giaBan: variant.value.gia_ban,
      trangThai: variant.value.trang_thai_num === 1 ? 'Còn hàng' : 'Hết hàng',
      duongDanAnh: variant.value.anh,
      qr: variant.value.qr,
    }

    const formData = new FormData()
    formData.append('data', new Blob([JSON.stringify(payload)], { type: 'application/json' }))

    if (variant.value.imageFile) {
      formData.append('image', variant.value.imageFile)
    }

    // ===============================
    // 4. GỌI BACKEND
    // ===============================
    await axios.put(`/bien-the/${variant.value.id}`, formData)

    toast.success('Cập nhật biến thể thành công!')
    emit('updated')
    emit('close')

  } catch (err) {
    console.error('❌ Lỗi cập nhật:', err)
    toast.error('Cập nhật thất bại: ' + (err.response?.data?.message || err.message))
  }
}



const handleImageChange = e => {
  const file = e.target.files[0]
  if (!file) return
  variant.value.anh = URL.createObjectURL(file)
  variant.value.imageFile = file
}

const removeImage = () => {
  variant.value.anh = null
  variant.value.imageFile = null
}

const downloadQR = async () => {
  if (!variant.value.qr) return
  try {
    const res = await fetch(variant.value.qr)
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `QR_${variant.value.ten_san_pham || 'variant'}.png`
    a.click()
    URL.revokeObjectURL(url)
  } catch (err) {
    toast.error('Không thể tải QR')
  }
}

const colorMap = {
  Đen: '#000000', Trắng: '#ffffff', 'Xanh navy': '#001f3f', Xám: '#808080',
  Đỏ: '#ff0000', 'Xanh lá': '#008000', Vàng: '#ffff00', Hồng: '#ff69b4',
  Be: '#f5f5dc', Nâu: '#8b4513'
}

const getTextColor = colorName => {
  const hex = colorMap[colorName] || '#fff'
  const bigint = parseInt(hex.replace('#', ''), 16)
  const brightness = ((bigint >> 16 & 255) * 299 + (bigint >> 8 & 255) * 587 + (bigint & 255) * 114) / 1000
  return brightness > 125 ? '#000' : '#fff'
}
</script>

<style scoped>
.edit-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1050;
}
.edit-modal {
  width: 720px;
  max-width: 95vw;
  border-radius: 12px;
}
</style>