<template>
  <div class="edit-overlay">
    <div class="card shadow-lg p-4 border-0 edit-modal">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h5 class="fw-bold">🛠 Cập nhật biến thể</h5>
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
              <button
                class="btn btn-sm btn-danger position-absolute top-0 end-0 m-1 p-1"
                title="Xóa ảnh"
                @click="removeImage"
              >
                <i class="bi bi-trash"></i>
              </button>
            </div>

            <!-- Ô thêm ảnh -->
            <label
              for="uploadAnh"
              class="border rounded d-flex flex-column align-items-center justify-content-center"
              style="width: 100px; height: 100px; cursor: pointer; border-style: dashed"
            >
              <span class="fs-4 text-muted">＋</span>
              <small class="text-muted">Thêm</small>
            </label>
            <input id="uploadAnh" type="file" accept="image/*" @change="handleImageChange" hidden />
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
          <!-- Tên sản phẩm -->
          <div class="mb-3">
            <label class="form-label fw-semibold">Tên sản phẩm</label>
            <input v-model="variant.ten_san_pham" class="form-control" disabled />
          </div>

          <!-- Giá và số lượng -->
          <div class="row g-3 mb-3">
            <div class="col-md-6">
              <label class="form-label fw-semibold">Giá bán</label>
              <input v-model.number="variant.gia_ban" type="number" class="form-control" />
            </div>
            <div class="col-md-6">
              <label class="form-label fw-semibold">Số lượng</label>
              <input v-model.number="variant.so_luong" type="number" class="form-control" />
            </div>
          </div>

          <!-- Trạng thái -->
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
              >
                <!-- Tag hiển thị màu -->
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

                <!-- Option dropdown -->
                <template #option="{ option }">
                  <span
                    :style="{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                    }"
                  >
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
              />
            </div>
            <div class="col-md-6">
              <label class="form-label fw-semibold">Danh mục</label>
              <select v-model="variant.id_danh_muc" class="form-select">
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
              <select v-model="variant.id_nha_san_xuat" class="form-select">
                <option value="">-- Chọn NSX --</option>
                <option v-for="i in nhaSanXuatOptions" :key="i.id" :value="i.id">
                  {{ i.ten_nha_san_xuat }}
                </option>
              </select>
            </div>
            <div class="col-md-6">
              <label class="form-label fw-semibold">Chất liệu</label>
              <select v-model="variant.id_chat_lieu" class="form-select">
                <option value="">-- Chọn chất liệu --</option>
                <option v-for="i in chatLieuOptions" :key="i.id" :value="i.id">
                  {{ i.ten_chat_lieu }}
                </option>
              </select>
            </div>
          </div>

          <div class="mt-4 d-flex gap-2">
            <button class="btn btn-warning" @click="updateVariant">💾 Lưu thay đổi</button>
            <button class="btn btn-secondary" @click="close">⬅ Đóng</button>
          </div>
        </div>
      </div>

      <div v-else class="text-center py-4 text-muted">Đang tải dữ liệu...</div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, defineProps, getCurrentInstance, onMounted } from 'vue'
import axios from 'axios'
import Multiselect from 'vue-multiselect'
import 'vue-multiselect/dist/vue-multiselect.css'
import QRCode from 'qrcode'
const props = defineProps({ variantData: { type: Object, required: true } })
const { emit } = getCurrentInstance()

const variant = ref({})
const optionsLoaded = ref(false)

const danhMucOptions = ref([])
const chatLieuOptions = ref([])
const nhaSanXuatOptions = ref([])
const mauSacOptions = ref([])
const kichCoOptions = ref([])
const downloadQR = async () => {
  if (!variant.value.qr) {
    alert('Không có mã QR để tải.')
    return
  }

  try {
    const response = await fetch(variant.value.qr, { mode: 'cors' })
    const blob = await response.blob()
    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = `QR_${variant.value.ten_san_pham || 'variant'}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    URL.revokeObjectURL(url)
  } catch (error) {
    console.error('❌ Lỗi khi tải mã QR:', error)
    alert('Không thể tải mã QR. Vui lòng thử lại!')
  }
}
const loadOptions = async () => {
  try {
    const [dm, cl, nsx, ms, kc] = await Promise.all([
      axios.get('http://localhost:5000/api/danh-muc'),
      axios.get('http://localhost:5000/api/chat-lieu'),
      axios.get('http://localhost:5000/api/nha-san-xuat'),
      axios.get('http://localhost:5000/api/mau-sac'),
      axios.get('http://localhost:5000/api/kich-co'),
    ])
    danhMucOptions.value = dm.data
    chatLieuOptions.value = cl.data
    nhaSanXuatOptions.value = nsx.data
    mauSacOptions.value = ms.data
    kichCoOptions.value = kc.data
    optionsLoaded.value = true
  } catch (err) {
    console.error('❌ Lỗi load options:', err)
  }
}

onMounted(loadOptions)

// watch variantData + optionsLoaded
watch(
  [() => props.variantData, optionsLoaded],
  ([v, loaded]) => {
    if (!v || !loaded) return

    const copy = { ...v }

    // Ảnh + QR
    copy.anh = v.duong_dan_anh?.trim() || null
    copy.qr = v.qr?.trim() || null // ✅ gán QR từ backend

    // 🧩 Thêm log kiểm tra
    console.log('🧩 [DEBUG] QR từ backend:', v.qr)
    console.log('🧩 [DEBUG] variant.qr sau khi gán:', copy.qr)

    // Trạng thái
    copy.trang_thai_num = v.trang_thai === 'Còn hàng' ? 1 : 0

    // Màu sắc, kích cỡ
    copy.mau_sac = v.ten_mau_sac ? [{ id: v.id_mau_sac, ten_mau_sac: v.ten_mau_sac }] : []
    copy.kich_co = v.ten_kich_co ? [{ id: v.id_kich_co, ten_kich_co: v.ten_kich_co }] : []

    // Map danh mục, NSX, chất liệu
    copy.id_danh_muc = danhMucOptions.value.find((o) => o.ten_danh_muc === v.ten_danh_muc)?.id || ''
    copy.id_nha_san_xuat =
      nhaSanXuatOptions.value.find((o) => o.ten_nha_san_xuat === v.ten_nha_san_xuat)?.id || ''
    copy.id_chat_lieu =
      chatLieuOptions.value.find((o) => o.ten_chat_lieu === v.ten_chat_lieu)?.id || ''

    variant.value = copy

    // 🧩 Log thêm để chắc chắn variant đã có QR
    console.log('✅ [DEBUG] variant.value.qr hiện tại:', variant.value.qr)
  },
  { immediate: true, deep: true },
)

const close = () => emit('close')

const updateVariant = async () => {
  if (!variant.value) return

  try {
    // 1️⃣ Upload ảnh sản phẩm nếu có
    if (variant.value.imageFile) {
      const cloudForm = new FormData()
      cloudForm.append('file', variant.value.imageFile)
      cloudForm.append('upload_preset', 'upload-img')

      const cloudRes = await axios.post(
        `https://api.cloudinary.com/v1_1/dirgswwyk/image/upload`,
        cloudForm,
      )
      variant.value.anh = cloudRes.data.secure_url
      console.log('✅ Ảnh mới đã upload Cloudinary:', variant.value.anh)
    }

    // 2️⃣ Tạo QR code mới dựa trên ID hoặc URL sản phẩm
    const qrData = `https://shop.com/variant/${variant.value.id}` // hoặc bất kỳ dữ liệu nào bạn muốn
    const qrDataUrl = await QRCode.toDataURL(qrData)

    // Upload QR code lên Cloudinary
    const qrBlob = await (await fetch(qrDataUrl)).blob()
    const qrForm = new FormData()
    qrForm.append('file', qrBlob)
    qrForm.append('upload_preset', 'upload-img')

    const qrRes = await axios.post(`https://api.cloudinary.com/v1_1/dirgswwyk/image/upload`, qrForm)
    variant.value.qr = qrRes.data.secure_url
    console.log('✅ QR code mới đã upload Cloudinary:', variant.value.qr)

    // 3️⃣ Tạo payload JSON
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

    // 4️⃣ Tạo FormData gửi lên backend
    const formData = new FormData()
    formData.append('data', new Blob([JSON.stringify(payload)], { type: 'application/json' }))

    // Gửi file ảnh nếu muốn backend lưu
    if (variant.value.imageFile) {
      formData.append('image', variant.value.imageFile)
    }

    // 5️⃣ Gửi lên backend
    const res = await axios.put(
      `http://localhost:5000/api/bien-the/${variant.value.id}`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    )

    alert(res.data.message || 'Cập nhật thành công')
    emit('updated')
    emit('close')
    window.location.reload()
  } catch (err) {
    console.error('❌ Lỗi cập nhật:', err)
    alert('Cập nhật thất bại')
  }
}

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
const handleImageChange = (e) => {
  const file = e.target.files[0]
  if (!file) return

  // Hiển thị ảnh local tạm thời
  variant.value.anh = URL.createObjectURL(file)

  // Lưu file để upload thật khi nhấn "Lưu"
  variant.value.imageFile = file
  console.log('🖼 Ảnh mới được chọn:', file.name)
}

const removeImage = () => {
  variant.value.anh = null
  variant.value.id_anh_san_pham = null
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
  width: 700px;
  border-radius: 8px;
}
</style>
