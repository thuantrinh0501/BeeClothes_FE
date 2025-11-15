<template>
  <div class="container-fluid p-4">
    <!-- Header -->
    <div class="page-header mb-4 d-flex justify-content-between align-items-center">
      <h4 class="mb-0 fw-bold text-secondary">
        {{ isEdit ? 'Sửa Nhân Viên' : 'Thêm Nhân Viên' }}
        <span v-if="isDirty" class="text-warning ms-2" title="Có thay đổi chưa lưu">*</span>
      </h4>
      <router-link to="/nhan-vien" class="btn btn-sm btn-outline-secondary">
        Quay lại
      </router-link>
    </div>

    <!-- Form Card -->
    <div class="card shadow-sm border-0">
      <div class="card-body p-4">
        <form @submit.prevent="confirmSave" novalidate>
          <div class="row g-4">
            <!-- PHẦN 1: THÔNG TIN CƠ BẢN -->
            <div class="col-12">
              <h5 class="text-secondary mb-3 pb-2 border-bottom">
                Thông tin cơ bản
              </h5>
            </div>

            <!-- ẢNH NHÂN VIÊN -->
            <div class="col-md-2">
              <label class="form-label fw-semibold d-block text-center">Ảnh nhân viên</label>
              <div class="image-upload-compact">
                <input
                  ref="fileInput"
                  type="file"
                  class="d-none"
                  accept="image/*"
                  @change="onFileChange"
                />
                <div class="preview-compact" @click="$refs.fileInput.click()">
                  <img v-if="anhPreview" :src="anhPreview" class="img-compact" />
                  <div v-else class="placeholder-compact">
                    <i class="bi bi-camera fs-3"></i>
                    <small class="d-block mt-1">Chọn ảnh</small>
                  </div>
                </div>
                <button
                  v-if="anhPreview"
                  type="button"
                  class="btn btn-xs btn-outline-secondary mt-2 w-100"
                  @click="$refs.fileInput.click()"
                >
                  Đổi
                </button>
              </div>
            </div>

            <!-- Thông tin bên phải -->
            <div class="col-md-10">
              <div class="row g-3">
                <!-- HỌ VÀ TÊN -->
                <div class="col-md-6">
                  <label class="form-label fw-semibold"
                    >Họ và Tên <span class="text-danger">*</span></label
                  >
                  <input
                    v-model="form.tenNhanVien"
                    class="form-control form-control-custom"
                    placeholder="Nhập họ và tên"
                    required
                  />
                </div>

                <!-- EMAIL -->
                <div class="col-md-6">
                  <label class="form-label fw-semibold"
                    >Email <span class="text-danger">*</span></label
                  >
                  <input
                    v-model="form.email"
                    type="email"
                    class="form-control form-control-custom"
                    placeholder="email@example.com"
                    required
                  />
                </div>

                <!-- MÃ NHÂN VIÊN -->
                <div class="col-md-4">
                  <label class="form-label fw-semibold">Mã nhân viên</label>
                  <input
                    v-model="form.maNhanVien"
                    class="form-control form-control-custom"
                    readonly
                    placeholder="Tự động"
                  />
                </div>

                <!-- TÊN TÀI KHOẢN -->
                <div class="col-md-4">
                  <label class="form-label fw-semibold">Tên tài khoản</label>
                  <input
                    v-model="form.tenTaiKhoan"
                    class="form-control form-control-custom"
                    readonly
                    placeholder="Tự động"
                  />
                </div>

                <!-- SỐ ĐIỆN THOẠI -->
                <div class="col-md-4">
                  <label class="form-label fw-semibold">Số điện thoại</label>
                  <input
                    v-model="form.soDienThoai"
                    class="form-control form-control-custom"
                    :class="{ 'is-invalid': sdtError }"
                    placeholder="0xxx xxx xxx"
                    maxlength="11"
                  />
                  <div v-if="isCheckingSdt" class="text-info small mt-1">
                    Đang kiểm tra...
                  </div>
                  <div v-if="sdtError" class="invalid-feedback d-block">
                    {{ sdtError }}
                  </div>
                </div>
              </div>
            </div>

            <!-- PHẦN 2: THÔNG TIN CÁ NHÂN -->
            <div class="col-12 mt-4">
              <h5 class="text-secondary mb-3 pb-2 border-bottom">
                Thông tin cá nhân
              </h5>
            </div>

            <!-- NGÀY SINH -->
            <div class="col-md-3">
              <label class="form-label fw-semibold">Ngày sinh</label>
              <input v-model="form.ngaySinh" type="date" class="form-control form-control-custom" />
            </div>

            <!-- GIỚI TÍNH -->
            <div class="col-md-3">
              <label class="form-label fw-semibold">Giới tính</label>
              <div class="d-flex gap-4 mt-2">
                <div class="form-check">
                  <input
                    class="form-check-input"
                    type="radio"
                    :value="true"
                    v-model="form.gioiTinh"
                    id="nam"
                  />
                  <label class="form-check-label fw-medium" for="nam">Nam</label>
                </div>
                <div class="form-check">
                  <input
                    class="form-check-input"
                    type="radio"
                    :value="false"
                    v-model="form.gioiTinh"
                    id="nu"
                  />
                  <label class="form-check-label fw-medium" for="nu">Nữ</label>
                </div>
              </div>
            </div>

            <!-- CCCD -->
            <div class="col-md-4">
              <label class="form-label fw-semibold">Căn cước công dân</label>
              <div class="input-group">
                <input
                  v-model="form.canCuocCongDan"
                  class="form-control form-control-custom"
                  placeholder="Số CCCD"
                />
                <label class="btn btn-outline-secondary input-group-text" for="cccdFile">
                  Quét
                </label>
                <input
                  type="file"
                  id="cccdFile"
                  class="d-none"
                  accept="image/*"
                  @change="scanCCCD"
                />
              </div>
            </div>

            <!-- QUYỀN -->
            <div class="col-md-2">
              <label class="form-label fw-semibold">Quyền <span class="text-danger">*</span></label>
              <select v-model="form.tenPhanQuyen" class="form-select form-control-custom" required>
                <option value="" disabled>-- Chọn --</option>
                <option value="NHAN_VIEN">Nhân viên</option>
                <option value="QUAN_LY">Quản lý</option>
              </select>
            </div>

            <!-- PHẦN 3: ĐỊA CHỈ -->
            <div class="col-12 mt-4">
              <h5 class="text-secondary mb-3 pb-2 border-bottom">
                Địa chỉ
              </h5>
            </div>

            <!-- TỈNH/THÀNH -->
            <div class="col-md-4">
              <label class="form-label fw-semibold">Tỉnh/Thành phố</label>
              <select
                v-model="form.tinhThanhPho"
                class="form-select form-control-custom"
                @change="handleTinhChange"
              >
                <option value="">-- Chọn Tỉnh/TP --</option>
                <option v-for="t in tinhList" :key="t.code" :value="t.code">{{ t.name }}</option>
              </select>
            </div>

            <!-- QUẬN/HUYỆN -->
            <div class="col-md-4">
              <label class="form-label fw-semibold">Quận/Huyện</label>
              <select
                v-model="form.quanHuyen"
                class="form-select form-control-custom"
                @change="handleQuanChange"
                :disabled="!form.tinhThanhPho"
              >
                <option value="">-- Chọn Quận/Huyện --</option>
                <option v-for="q in quanList" :key="q.code" :value="q.code">{{ q.name }}</option>
              </select>
            </div>

            <!-- XÃ/PHƯỜNG -->
            <div class="col-md-4">
              <label class="form-label fw-semibold">Xã/Phường</label>
              <select
                v-model="form.xaPhuong"
                class="form-select form-control-custom"
                :disabled="!form.quanHuyen"
              >
                <option value="">-- Chọn Xã/Phường --</option>
                <option v-for="x in xaList" :key="x.code" :value="x.name">{{ x.name }}</option>
              </select>
            </div>

            <!-- ĐỊA CHỈ CỤ THỂ -->
            <div class="col-12">
              <label class="form-label fw-semibold">Địa chỉ cụ thể</label>
              <input
                v-model="form.diaChiCuThe"
                class="form-control form-control-custom"
                placeholder="Số nhà, tên đường..."
              />
            </div>

            <!-- GHI CHÚ -->
            <div class="col-12 mt-3">
              <label class="form-label fw-semibold">Ghi chú</label>
              <textarea
                v-model="form.ghiChu"
                class="form-control form-control-custom"
                rows="3"
                placeholder="Ghi chú thêm..."
              ></textarea>
            </div>
          </div>

          <!-- NÚT HÀNH ĐỘNG -->
          <div class="mt-5 d-flex justify-content-end gap-3">
            <button
              type="button"
              class="btn btn-lg btn-outline-secondary px-4"
              @click="confirmCancel"
            >
              Hủy
            </button>
            <button type="submit" class="btn btn-lg btn-secondary px-5" :disabled="saving">
              <span v-if="saving" class="spinner-border spinner-border-sm me-2"></span>
              {{ saving ? 'Đang lưu...' : isEdit ? 'Cập nhật' : 'Thêm nhân viên' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Toast -->
    <div class="toast-container position-fixed bottom-0 end-0 p-3" style="z-index: 1100">
      <div
        v-for="t in toasts"
        :key="t.id"
        class="toast show align-items-center text-white border-0 shadow-lg"
        :class="`bg-${t.type}`"
        role="alert"
      >
        <div class="d-flex">
          <div class="toast-body fw-semibold">
            {{ t.message }}
          </div>
          <button
            type="button"
            class="btn-close btn-close-white"
            @click="removeToast(t.id)"
          ></button>
        </div>
      </div>
    </div>

    <!-- MODAL XÁC NHẬN -->
    <div class="modal fade" id="confirmModal" tabindex="-1" data-bs-backdrop="static">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg">
          <div class="modal-header bg-secondary text-white">
            <h5 class="modal-title fw-bold">
              Xác nhận thao tác
            </h5>
            <button
              type="button"
              class="btn-close btn-close-white"
              data-bs-dismiss="modal"
            ></button>
          </div>
          <div class="modal-body py-4 text-center">
            <p class="mb-0 fs-5" v-html="confirmMessage"></p>
          </div>
          <div class="modal-footer justify-content-center gap-3">
            <button type="button" class="btn btn-outline-secondary px-4" data-bs-dismiss="modal">
              Hủy
            </button>
            <button
              type="button"
              class="btn btn-secondary px-4"
              @click="confirmAction"
              :disabled="saving"
            >
              <span v-if="saving" class="spinner-border spinner-border-sm me-2"></span>
              {{ confirmButtonText }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useRouter, useRoute, onBeforeRouteLeave } from 'vue-router'
import nhanVienService from '@/service/nhanVienService'
import diaChiService from '@/service/diaChiService'
import * as bootstrap from 'bootstrap'

const router = useRouter()
const route = useRoute()
const isEdit = computed(() => !!route.params.id)
const saving = ref(false)
const toasts = ref([])
const anhFile = ref(null)
const anhPreview = ref('')
const fileInput = ref(null)

// === FORM ===
const form = ref({
  maNhanVien: '',
  tenNhanVien: '',
  tenTaiKhoan: '',
  email: '',
  soDienThoai: '',
  gioiTinh: null,
  ngaySinh: '',
  canCuocCongDan: '',
  anhNhanVien: null,
  tenPhanQuyen: '',
  tinhThanhPho: '',
  quanHuyen: '',
  xaPhuong: '',
  diaChiCuThe: '',
  ghiChu: '',
})

// === ĐỊA CHỈ ===
const tinhList = ref([])
const quanList = ref([])
const xaList = ref([])

// === TRẠNG THÁI ===
const originalForm = ref({})
const isDirty = ref(false)
const sdtError = ref('')
const isCheckingSdt = ref(false)
let sdtTimeout = null
const isTinhReady = ref(false)  // ĐỢI TỈNH XONG

// === HÀM CHUẨN HÓA (SIÊU MẠNH) ===
const normalize = (str) => str
  .toLowerCase()
  .replace(/đ/g, 'd')
  .replace(/duong/g, 'duong')
  .replace(/thanh/g, 'thanh')
  .replace(/phuong/g, 'phuong')
  .replace(/[^a-z0-9\s]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()

// === TOAST ===
const showToast = (msg, type = 'success') => {
  const id = Date.now()
  toasts.value.push({ id, message: msg, type })
  setTimeout(() => removeToast(id), type === 'danger' ? 6000 : 4000)
}
const removeToast = (id) => (toasts.value = toasts.value.filter((t) => t.id !== id))

// === UPLOAD ẢNH ===
const onFileChange = (e) => {
  const file = e.target.files[0]
  if (file) {
    anhFile.value = file
    anhPreview.value = URL.createObjectURL(file)
    if (fileInput.value) fileInput.value.value = ''
    checkDirty()
  }
}

// === QUÉT CCCD – CHỈ CHẠY KHI TỈNH SẴN SÀNG ===
const scanCCCD = async (e) => {
  if (!isTinhReady.value) {
    showToast('Chưa tải xong danh sách tỉnh!', 'danger')
    return
  }

  const file = e.target.files[0]
  if (!file) return

  showToast('Đang quét CCCD...', 'info')
  try {
    const res = await nhanVienService.scanCccd(file)
    const data = res.data

    if (data.canCuocCongDan) form.value.canCuocCongDan = data.canCuocCongDan
    if (data.tenNhanVien?.trim()) form.value.tenNhanVien = data.tenNhanVien.trim()
    if (data.ngaySinh) form.value.ngaySinh = data.ngaySinh
    if (data.gioiTinh !== null && data.gioiTinh !== undefined) {
      form.value.gioiTinh = data.gioiTinh === 'true'
    }

    if (data.diaChiCuThe?.trim()) {
      form.value.diaChiCuThe = data.diaChiCuThe.trim()
      await autoFillAddress(data.diaChiCuThe)
    }

    if (data.tenNhanVien?.trim()) {
      await generateMaVaTaiKhoan(data.tenNhanVien.trim())
    }

    showToast('Quét CCCD thành công!', 'success')
    checkDirty()
  } catch (err) {
    const msg = err.response?.data?.error || 'Không đọc được CCCD'
    showToast('Lỗi quét CCCD: ' + msg, 'danger')
    console.error('OCR Error:', err)
  } finally {
    e.target.value = ''
  }
}

// === TỰ ĐỘNG ĐIỀN ĐỊA CHỈ – SIÊU CHÍNH XÁC ===
const autoFillAddress = async (address) => {
  if (!address?.trim() || !isTinhReady.value) return

  const addr = normalize(address)
  const parts = addr.split(/[,\/]/).map(p => p.trim()).filter(Boolean)
  if (parts.length === 0) return

  let tinhCode = null
  let quanCode = null

  // BƯỚC 1: TÌM TỈNH TỪ CUỐI
  for (let i = parts.length - 1; i >= 0; i--) {
    const part = parts[i]
    const found = tinhList.value.find(t => {
      const name = normalize(t.name)
      return name.includes(part) || part.includes(name)
    })
    if (found) {
      tinhCode = found.code
      parts.splice(i, 1)
      break
    }
  }

  if (!tinhCode) return

  // BƯỚC 2: CẬP NHẬT TỈNH + LOAD QUẬN (ĐỢI)
  form.value.tinhThanhPho = tinhCode
  try {
    const { districts } = await diaChiService.getQuan(tinhCode)
    quanList.value = districts || []
  } catch (err) {
    console.error('Lỗi load quận:', err)
    return
  }

  // BƯỚC 3: TÌM QUẬN
  for (const part of parts) {
    const found = quanList.value.find(q => {
      const name = normalize(q.name)
      return name.includes(part) || part.includes(name)
    })
    if (found) {
      quanCode = found.code
      form.value.quanHuyen = quanCode
      try {
        const { wards } = await diaChiService.getXa(quanCode)
        xaList.value = wards || []
      } catch (err) {
        console.error('Lỗi load xã:', err)
      }
      break
    }
  }

  // BƯỚC 4: TÌM XÃ
  if (xaList.value.length > 0 && quanCode) {
    for (const part of parts) {
      const found = xaList.value.find(x => {
        const name = normalize(x.name)
        return name.includes(part) || part.includes(name)
      });
      if (found) {
        form.value.xaPhuong = found.name
        break
      }
    }
  }

  // BƯỚC 5: CẬP NHẬT ĐỊA CHỈ CỤ THỂ
  const remaining = parts.filter(p =>
    !tinhList.value.some(t => normalize(t.name).includes(p)) &&
    !quanList.value.some(q => normalize(q.name).includes(p)) &&
    !xaList.value.some(x => normalize(x.name).includes(p))
  )
  form.value.diaChiCuThe = remaining.join(', ') || ''

  checkDirty()
}

// === SINH MÃ + TÀI KHOẢN ===
const generateMaVaTaiKhoan = async (hoTen) => {
  if (!hoTen?.trim()) return
  try {
    const res = await nhanVienService.generateTaiKhoanVaMa(hoTen)
    form.value.maNhanVien = res.data.maNhanVien || ''
    form.value.tenTaiKhoan = res.data.tenTaiKhoan || ''
  } catch (err) {
    showToast('Không thể tạo mã/tài khoản!', 'danger')
  }
}

watch(() => form.value.tenNhanVien, async (newVal) => {
  const hoTen = newVal?.trim()
  if (!hoTen) {
    form.value.maNhanVien = ''
    form.value.tenTaiKhoan = ''
    return
  }
  if (!isEdit.value) await generateMaVaTaiKhoan(hoTen)
  checkDirty()
}, { immediate: false })

// === KIỂM TRA SDT ===
watch(() => form.value.soDienThoai, (newVal) => {
  clearTimeout(sdtTimeout)
  sdtError.value = ''
  isCheckingSdt.value = false
  const sdt = newVal?.trim()
  if (!sdt) return
  if (!/^[0-9]{10,11}$/.test(sdt)) {
    sdtError.value = 'Số điện thoại phải có 10-11 chữ số'
    return
  }
  sdtTimeout = setTimeout(async () => {
    isCheckingSdt.value = true
    try {
      const excludeId = isEdit.value ? route.params.id : null
      const res = await nhanVienService.checkSoDienThoai(sdt, excludeId)
      if (res.data.exists) sdtError.value = 'Số điện thoại đã được sử dụng'
    } catch (err) {
      showToast('Lỗi kiểm tra số điện thoại', 'danger')
    } finally {
      isCheckingSdt.value = false
    }
  }, 600)
})

// === KIỂM TRA THAY ĐỔI ===
const checkDirty = () => {
  nextTick(() => {
    const formStr = JSON.stringify({ ...form.value, anhNhanVien: !!anhFile.value })
    const origStr = JSON.stringify({ ...originalForm.value, anhNhanVien: false })
    isDirty.value = formStr !== origStr
  })
}
watch(form, checkDirty, { deep: true })
watch(anhFile, checkDirty)

// === LOAD TỈNH ===
const loadTinhList = async () => {
  const cached = localStorage.getItem('tinhList')
  if (cached) {
    tinhList.value = JSON.parse(cached)
  } else {
    try {
      const data = await diaChiService.getTinh()
      tinhList.value = data
      localStorage.setItem('tinhList', JSON.stringify(data))
    } catch (e) {
      showToast('Không thể tải danh sách tỉnh!', 'danger')
    }
  }
}

// === onMounted – ĐỢI TỈNH XONG MỚI CHO PHÉP QUÉT ===
onMounted(async () => {
  showToast('Đang tải danh sách tỉnh...', 'info')
  await loadTinhList()

  if (isEdit.value) {
    await loadNhanVien()
  } else {
    try {
      const res = await nhanVienService.generateMaNhanVienAuto()
      form.value.maNhanVien = res.data || ''
      form.value.tenTaiKhoan = ''
    } catch (err) {
      showToast('Không thể tạo mã nhân viên!', 'danger')
    }
    originalForm.value = JSON.parse(JSON.stringify(form.value))
  }

  isTinhReady.value = true
  showToast('Sẵn sàng quét CCCD!', 'success')
})

// === ĐỊA CHỈ ===
const handleTinhChange = async () => {
  form.value.quanHuyen = ''
  form.value.xaPhuong = ''
  xaList.value = []
  if (form.value.tinhThanhPho) {
    const data = await diaChiService.getQuan(form.value.tinhThanhPho)
    quanList.value = data.districts
  } else {
    quanList.value = []
  }
  checkDirty()
}

const handleQuanChange = async () => {
  form.value.xaPhuong = ''
  if (form.value.quanHuyen) {
    const data = await diaChiService.getXa(form.value.quanHuyen)
    xaList.value = data.wards
  } else {
    xaList.value = []
  }
  checkDirty()
}

// === LƯU, HỦY, MODAL, VALIDATE, LOAD NHÂN VIÊN ===
let confirmModal = null
const confirmMessage = ref('')
const confirmButtonText = ref('')
const confirmCallback = ref(null)

const openConfirm = (message, buttonText, callback) => {
  confirmMessage.value = message
  confirmButtonText.value = buttonText
  confirmCallback.value = callback
  if (!confirmModal) confirmModal = new bootstrap.Modal('#confirmModal')
  confirmModal.show()
}

const confirmAction = async () => {
  if (confirmCallback.value) {
    await confirmCallback.value()
    confirmModal?.hide()
  }
}

const confirmSave = async () => {
  if (sdtError.value) return showToast('Số điện thoại đã được sử dụng!', 'danger')
  const isValid = await validate()
  if (!isValid) return
  openConfirm(
    `Bạn có chắc muốn <strong>${isEdit.value ? 'cập nhật' : 'thêm'}</strong> nhân viên <strong>"${form.value.tenNhanVien}"</strong>?`,
    isEdit.value ? 'Cập nhật' : 'Thêm ngay',
    save
  )
}

const save = async () => {
  saving.value = true
  const cleanText = (text) => (!text ? '' : text.trim())
  const tinh = tinhList.value.find(t => t.code === form.value.tinhThanhPho)
  const quan = quanList.value.find(q => q.code === form.value.quanHuyen)
  const xa = xaList.value.find(x => x.name === form.value.xaPhuong)

  const payload = {
    ...form.value,
    tinhThanhPho: tinh ? cleanText(tinh.name) : '',
    quanHuyen: quan ? cleanText(quan.name) : '',
    xaPhuong: xa ? cleanText(xa.name) : cleanText(form.value.xaPhuong),
    anhNhanVien: anhFile.value,
  }

  try {
    await nhanVienService.save(payload, isEdit.value ? route.params.id : null)
    showToast(isEdit.value ? 'Cập nhật thành công!' : 'Thêm thành công!', 'success')
    originalForm.value = JSON.parse(JSON.stringify(form.value))
    anhFile.value = null
    isDirty.value = false
    setTimeout(() => router.push('/nhan-vien'), 1000)
  } catch (err) {
    const msg = err.response?.data?.error || Object.values(err.response?.data?.errors || {}).flat().join(', ') || err.message
    showToast(msg || 'Lỗi lưu!', 'danger')
  } finally {
    saving.value = false
  }
}

const confirmCancel = () => {
  if (!isDirty.value) {
    router.push('/nhan-vien')
    return
  }
  openConfirm(
    'Bạn có thay đổi chưa lưu.<br><small class="text-muted">Rời trang sẽ mất dữ liệu.</small>',
    'Hủy bỏ',
    () => router.push('/nhan-vien')
  )
}

onBeforeRouteLeave((to, from, next) => {
  if (!isDirty.value) return next()
  openConfirm(
    'Bạn có thay đổi chưa lưu. Rời trang sẽ mất dữ liệu.<br><small>Bạn có muốn tiếp tục?</small>',
    'Rời trang',
    () => next()
  )
})

const validate = async () => {
  if (!form.value.tenNhanVien?.trim()) return showToast('Vui lòng nhập họ tên!', 'danger'), false
  if (!form.value.email?.includes('@') || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email)) {
    return showToast('Email không hợp lệ!', 'danger'), false
  }
  if (!form.value.tenPhanQuyen) return showToast('Vui lòng chọn quyền!', 'danger'), false
  if (form.value.soDienThoai?.trim() && !/^[0-9]{10,11}$/.test(form.value.soDienThoai.trim())) {
    return showToast('Số điện thoại phải có 10-11 chữ số!', 'danger'), false
  }
  if (sdtError.value) return showToast('Số điện thoại đã được sử dụng!', 'danger'), false
  if (!form.value.ngaySinh?.trim()) return showToast('Vui lòng nhập ngày sinh!', 'danger'), false
  const birthDate = new Date(form.value.ngaySinh)
  const today = new Date(); today.setHours(0,0,0,0)
  if (isNaN(birthDate.getTime()) || birthDate > today) return showToast('Ngày sinh không hợp lệ!', 'danger'), false
  const age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()
  const dayDiff = today.getDate() - birthDate.getDate()
  const adjustedAge = monthDiff < 0 || (monthDiff === 0 && dayDiff < 0) ? age - 1 : age
  if (adjustedAge < 16) return showToast('Nhân viên phải từ 16 tuổi trở lên!', 'danger'), false
  return true
}

const loadNhanVien = async () => {
  if (!isEdit.value) return
  try {
    const res = await nhanVienService.getById(route.params.id)
    const d = res.data

    form.value = {
      maNhanVien: d.ma_nhan_vien || '',
      tenNhanVien: d.ten_nhan_vien || '',
      tenTaiKhoan: d.ten_tai_khoan || '',
      email: d.email || '',
      soDienThoai: d.so_dien_thoai || '',
      gioiTinh: d.gioi_tinh,
      ngaySinh: d.ngay_sinh?.split('T')[0] || '',
      canCuocCongDan: d.can_cuoc_cong_dan || '',
      anhNhanVien: null,
      tenPhanQuyen: d.ten_phan_quyen === 'NHAN_VIEN' ? 'NHAN_VIEN' : 'QUAN_LY',
      tinhThanhPho: '',
      quanHuyen: '',
      xaPhuong: '',
      diaChiCuThe: d.dia_chi_cu_the || '',
      ghiChu: d.ghi_chu || '',
    }

    if (d.tinh_thanh_pho && tinhList.value.length > 0) {
      const tinh = tinhList.value.find(t => normalize(t.name).includes(normalize(d.tinh_thanh_pho)))
      if (tinh) {
        form.value.tinhThanhPho = tinh.code
        const quanRes = await diaChiService.getQuan(tinh.code)
        quanList.value = quanRes.districts || []

        if (d.quan_huyen) {
          const quan = quanList.value.find(q => normalize(q.name).includes(normalize(d.quan_huyen)))
          if (quan) {
            form.value.quanHuyen = quan.code
            const xaRes = await diaChiService.getXa(quan.code)
            xaList.value = xaRes.wards || []
            form.value.xaPhuong = d.xa_phuong || ''
          }
        }
      }
    }

    if (d.anh_nhan_vien) {
      anhPreview.value = `http://localhost:5000/uploads/nhanvien/${d.anh_nhan_vien}`
    }

    originalForm.value = JSON.parse(JSON.stringify(form.value))
    isDirty.value = false
  } catch (err) {
    console.error('Lỗi load nhân viên:', err)
    showToast('Không tải được nhân viên!', 'danger')
    router.push('/nhan-vien')
  }
}
</script>

<style scoped>
.form-control-custom,
.form-select {
  border-radius: 8px;
  border: 1.5px solid #ced4da;
  padding: 0.6rem 1rem;
  font-size: 0.95rem;
  transition: all 0.2s ease;
}

.form-control-custom:focus,
.form-select:focus {
  border-color: #6c757d;
  box-shadow: 0 0 0 0.2rem rgba(108, 117, 125, 0.25);
  outline: none;
}

h5.text-secondary {
  font-size: 1rem;
  font-weight: 600;
  color: #495057 !important;
}

.image-upload-compact {
  text-align: center;
}
.preview-compact {
  width: 110px;
  height: 130px;
  border: 2px dashed #ced4da;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.25s ease;
  background-color: #f8f9fa;
  overflow: hidden;
  margin: 0 auto;
}
.preview-compact:hover {
  border-color: #6c757d;
  background-color: #e9ecef;
  transform: translateY(-2px);
}
.img-compact {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 10px;
}
.placeholder-compact {
  color: #adb5bd;
  text-align: center;
}
.placeholder-compact small {
  font-size: 0.7rem;
  color: #6c757d;
}
.btn-xs {
  padding: 0.3rem 0.6rem;
  font-size: 0.75rem;
  border-radius: 6px;
}

.input-group .form-control-custom {
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
}
.input-group .input-group-text {
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
  border-top-right-radius: 8px;
  border-bottom-right-radius: 8px;
  cursor: pointer;
  background-color: #f8f9fa;
}

.page-header {
  border-bottom: 2px solid #e9ecef;
  padding-bottom: 0.75rem;
}
</style>

<style>
select.form-select {
  position: relative;
  z-index: 1000;
}
.modal-body,
.card-body {
  overflow: visible !important;
}
</style>