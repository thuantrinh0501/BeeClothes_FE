<template>
  <div class="container-fluid p-4">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h4 class="mb-0 fw-semibold text-dark">
        {{ isEdit ? 'Sửa Phiếu Giảm Giá' : 'Thêm Phiếu Giảm Giá' }}
      </h4>
      <router-link to="/phieu-giam-gia" class="btn btn-sm btn-outline-secondary">
        Quay lại
      </router-link>
    </div>

    <!-- Form Card -->
    <div class="card shadow-sm border-0">
      <div class="card-body p-4">
        <form @submit.prevent novalidate>
          <div class="row g-3">
            <!-- MÃ PHIẾU -->
            <div class="col-md-6">
              <label class="form-label fw-semibold"
                >Mã phiếu <span class="text-danger">*</span></label
              >
              <div class="input-group">
                <input
                  v-model.trim="form.maPhieuGiamGia"
                  class="form-control form-control-sm"
                  :disabled="isEdit"
                  required
                  placeholder="VD: PGG1234"
                />
                <button
                  type="button"
                  class="btn btn-outline-secondary btn-sm"
                  @click="generateMaPhieu"
                  :disabled="isEdit"
                  title="Tạo mã tự động"
                >
                  <i class="bi bi-arrow-clockwise"></i>
                </button>
              </div>
            </div>

            <!-- TÊN PHIẾU -->
            <div class="col-md-6">
              <label class="form-label fw-semibold"
                >Tên phiếu <span class="text-danger">*</span></label
              >
              <input
                v-model.trim="form.tenPhieuGiamGia"
                class="form-control form-control-sm"
                required
                placeholder="VD: Giảm 20% đơn từ 500k"
              />
            </div>

            <!-- LOẠI GIẢM GIÁ -->
            <div class="col-md-6">
              <label class="form-label fw-semibold"
                >Loại giảm giá <span class="text-danger">*</span></label
              >
              <select v-model.number="form.loaiGiam" class="form-select form-select-sm" required>
                <option :value="1">Giảm theo %</option>
                <option :value="0">Giảm tiền mặt</option>
              </select>
            </div>

            <!-- GIÁ TRỊ GIẢM -->
            <div class="col-md-6">
              <label class="form-label fw-semibold"
                >Giá trị giảm <span class="text-danger">*</span></label
              >
              <div class="input-group">
                <input
                  v-model.number="form.giaTriGiam"
                  type="number"
                  min="0"
                  :max="form.loaiGiam === 1 ? 100 : 10000000"
                  class="form-control form-control-sm"
                  required
                />
                <span class="input-group-text">{{ form.loaiGiam === 1 ? '%' : '₫' }}</span>
              </div>
            </div>

            <!-- ĐIỀU KIỆN TỐI THIỂU -->
            <div class="col-md-6">
              <label class="form-label fw-semibold">Giá trị tối thiểu</label>
              <input
                v-model.number="form.dieuKienToiThieu"
                type="number"
                min="0"
                class="form-control form-control-sm"
                placeholder="VD: 300000"
              />
            </div>

            <!-- GIẢM TỐI ĐA -->
            <div class="col-md-6">
              <label class="form-label fw-semibold">Giảm tối đa</label>
              <input
                v-model.number="form.dieuKienToiDa"
                type="number"
                min="0"
                class="form-control form-control-sm"
                placeholder="VD: 200000"
                :disabled="form.loaiGiam === 0"
              />
              <small v-if="form.loaiGiam === 0" class="text-muted d-block mt-1">
                <i class="bi bi-info-circle me-1"></i>Chỉ áp dụng khi giảm theo %
              </small>
            </div>

            <!-- SỐ LƯỢNG DÙNG - CHỈ HIỂN THỊ KHI LÀ PHIẾU CÔNG KHAI -->
            <div class="col-md-6" v-if="form.loaiPhieuGiamGia === 0">
              <label class="form-label fw-semibold">Số lượng sử dụng</label>
              <input
                v-model.number="form.soLuongDung"
                type="number"
                min="1"
                class="form-control form-control-sm"
                placeholder="Không giới hạn nếu để trống"
              />
            </div>

            <!-- NGÀY BẮT ĐẦU -->
            <div class="col-md-6">
              <label class="form-label fw-semibold"
                >Ngày bắt đầu <span class="text-danger">*</span></label
              >
              <input
                v-model="form.ngayBatDau"
                type="date"
                class="form-control form-control-sm"
                required
              />
            </div>

            <!-- NGÀY KẾT THÚC -->
            <div class="col-md-6">
              <label class="form-label fw-semibold"
                >Ngày kết thúc <span class="text-danger">*</span></label
              >
              <input
                v-model="form.ngayKetThuc"
                type="date"
                :min="form.ngayBatDau"
                class="form-control form-control-sm"
                required
              />
            </div>

            <!-- LOẠI PHIẾU -->
            <div class="col-md-6">
              <label class="form-label fw-semibold"
                >Loại phiếu <span class="text-danger">*</span></label
              >
              <div class="d-flex gap-4">
                <div class="form-check">
                  <input
                    class="form-check-input"
                    type="radio"
                    name="loaiPhieu"
                    :value="0"
                    v-model="form.loaiPhieuGiamGia"
                    id="congKhai"
                  />
                  <label class="form-check-label fw-medium" for="congKhai">Công khai</label>
                </div>
                <div class="form-check">
                  <input
                    class="form-check-input"
                    type="radio"
                    name="loaiPhieu"
                    :value="1"
                    v-model="form.loaiPhieuGiamGia"
                    id="caNhan"
                  />
                  <label class="form-check-label fw-medium" for="caNhan">Cá nhân</label>
                </div>
              </div>
            </div>

            <!-- BẢNG KHÁCH HÀNG -->
            <div class="col-12" v-if="form.loaiPhieuGiamGia === 1">
              <label class="form-label fw-semibold">Chọn khách hàng</label>
              <div class="card border-0 shadow-sm">
                <div class="card-body p-3">
                  <div class="input-group input-group-sm mb-3">
                    <span class="input-group-text">Tìm</span>
                    <input
                      v-model="customerSearch"
                      class="form-control form-control-sm"
                      placeholder="Tìm tên, email, SĐT..."
                    />
                  </div>
                  <div class="d-flex justify-content-between align-items-center mb-2">
                    <div class="form-check">
                      <input
                        class="form-check-input"
                        type="checkbox"
                        :checked="selectAllChecked"
                        @change="toggleSelectAll"
                        id="selectAll"
                      />
                      <label class="form-check-label small fw-medium" for="selectAll"
                        >Chọn tất cả</label
                      >
                    </div>
                    <small class="text-muted">
                      Đã chọn:
                      <strong class="text-secondary">{{ selectedKhachHangIds.length }}</strong>
                    </small>
                  </div>
                  <div class="table-responsive" style="max-height: 300px">
                    <table class="table table-sm table-hover mb-0">
                      <thead class="table-light sticky-top">
                        <tr>
                          <th style="width: 40px"></th>
                          <th class="text-start">Tên</th>
                          <th class="text-start">Email</th>
                          <th class="text-start">SĐT</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="kh in filteredKhachHang" :key="kh.id">
                          <td>
                            <input
                              class="form-check-input"
                              type="checkbox"
                              :value="kh.id"
                              v-model="selectedKhachHangIds"
                              :id="'kh' + kh.id"
                            />
                          </td>
                          <td>
                            <label :for="'kh' + kh.id" class="mb-0 fw-medium text-dark">
                              {{ kh.ten_khach_hang }}
                            </label>
                          </td>
                          <td>
                            <small class="text-muted">{{ kh.email }}</small>
                          </td>
                          <td>
                            <small class="text-dark">{{ kh.so_dien_thoai || '-' }}</small>
                          </td>
                        </tr>
                        <tr v-if="!filteredKhachHang.length">
                          <td colspan="4" class="text-center text-muted py-3 small">
                            Không tìm thấy khách hàng
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- NÚT HÀNH ĐỘNG -->
          <div class="mt-4 d-flex justify-content-end gap-2">
            <router-link to="/phieu-giam-gia" class="btn btn-outline-secondary btn-sm">
              Hủy
            </router-link>
            <button
              type="button"
              class="btn btn-warning btn-sm fw-semibold"
              @click="openConfirmSaveModal"
              :disabled="saving"
            >
              <span v-if="saving" class="spinner-border spinner-border-sm me-2"></span>
              {{ saving ? 'Đang lưu...' : isEdit ? 'Cập nhật' : 'Thêm phiếu' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- TOAST -->
    <div class="toast-container position-fixed top-0 end-0 p-3" style="z-index: 9999">
      <div
        v-for="t in toasts"
        :key="t.id"
        class="toast show align-items-center text-white border-0 shadow-lg"
        :class="`bg-${t.type}`"
        role="alert"
      >
        <div class="d-flex">
          <div class="toast-body fw-semibold">
            <i
              :class="{
                'bi bi-check-circle-fill': t.type === 'success',
                'bi bi-x-circle-fill': t.type === 'danger',
                'bi bi-info-circle-fill': t.type === 'info',
              }"
              class="me-2"
            ></i>
            {{ t.message }}
          </div>
          <button
            type="button"
            class="btn-close btn-close-white me-2 m-auto"
            @click="removeToast(t.id)"
          ></button>
        </div>
      </div>
    </div>

    <!-- MODAL XÁC NHẬN LƯU -->
    <div class="modal fade" id="confirmSaveModal" tabindex="-1" data-bs-backdrop="static">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg">
          <div class="modal-header bg-warning text-dark border-0">
            <h5 class="modal-title fw-bold">
              <i class="bi bi-exclamation-triangle-fill me-2"></i>
              Xác nhận {{ isEdit ? 'cập nhật' : 'thêm mới' }}
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body py-4">
            <p class="mb-3 fw-semibold">
              Bạn có chắc muốn {{ isEdit ? 'cập nhật' : 'thêm' }} phiếu giảm giá này?
            </p>
            <div class="bg-light p-3 rounded border">
              <p class="mb-1">
                <strong>Mã phiếu:</strong>
                <span class="text-primary">{{ form.maPhieuGiamGia || '(Tự sinh)' }}</span>
              </p>
              <p class="mb-1"><strong>Tên phiếu:</strong> {{ form.tenPhieuGiamGia }}</p>
              <p class="mb-0">
                <strong>Loại:</strong>
                <span :class="form.loaiPhieuGiamGia === 0 ? 'badge bg-success' : 'badge bg-danger'">
                  {{ form.loaiPhieuGiamGia === 0 ? 'Công khai' : 'Cá nhân' }}
                </span>
              </p>
            </div>
            <small class="text-muted d-block mt-3">
              <i class="bi bi-info-circle me-1"></i>
              Hành động này không thể hoàn tác.
            </small>
          </div>
          <div class="modal-footer border-0">
            <button type="button" class="btn btn-outline-secondary btn-sm" data-bs-dismiss="modal">
              <i class="bi bi-x-lg me-1"></i>Hủy
            </button>
            <button
              type="button"
              class="btn btn-warning btn-sm fw-semibold"
              @click="confirmSave"
              :disabled="saving"
            >
              <span v-if="saving" class="spinner-border spinner-border-sm me-2"></span>
              <i v-else class="bi bi-check-lg me-1"></i>
              {{ saving ? 'Đang lưu...' : isEdit ? 'Xác nhận cập nhật' : 'Xác nhận thêm' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL GỬI VOUCHER -->
    <div class="modal fade" id="confirmSendModal" tabindex="-1" data-bs-backdrop="static">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg">
          <div class="modal-header bg-info text-white border-0">
            <h5 class="modal-title fw-bold">
              <i class="bi bi-envelope-fill me-2"></i>
              Xác nhận gửi voucher
            </h5>
            <button
              type="button"
              class="btn-close btn-close-white"
              data-bs-dismiss="modal"
            ></button>
          </div>
          <div class="modal-body py-4">
            <p class="mb-3 fw-semibold">Bạn có chắc muốn gửi email voucher cho:</p>
            <div class="bg-light p-3 rounded border">
              <p class="mb-2">
                <strong>Mã phiếu:</strong>
                <span class="text-primary fw-bold">{{ pendingVoucherCode }}</span>
              </p>
              <p class="mb-0">
                <strong>Số khách hàng:</strong>
                <span class="text-success fw-bold">{{ pendingCustomerCount }}</span> người
              </p>
            </div>
            <small class="text-muted d-block mt-3">
              <i class="bi bi-info-circle me-1"></i>
              Email sẽ được gửi ngay lập tức và không thể hoàn tác.
            </small>
          </div>
          <div class="modal-footer border-0">
            <button type="button" class="btn btn-outline-secondary btn-sm" data-bs-dismiss="modal">
              <i class="bi bi-x-lg me-1"></i>Hủy
            </button>
            <button
              type="button"
              class="btn btn-success btn-sm fw-semibold"
              @click="confirmSend"
              :disabled="sendingEmail"
            >
              <span v-if="sendingEmail" class="spinner-border spinner-border-sm me-2"></span>
              <i v-else class="bi bi-send-fill me-1"></i>
              {{ sendingEmail ? 'Đang gửi...' : 'Gửi ngay' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL THÀNH CÔNG -->
    <div class="modal fade" id="successModal" tabindex="-1" data-bs-backdrop="static">
      <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
        <div class="modal-content border-0 shadow-lg">
          <div class="modal-header bg-success text-white border-0">
            <h5 class="modal-title fw-bold">
              <i class="bi bi-check-circle-fill me-2"></i>
              {{ isEdit ? 'Cập nhật thành công!' : 'Thêm phiếu thành công!' }}
            </h5>
          </div>
          <div class="modal-body py-5 text-center">
            <div class="success-animation mb-4">
              <i class="bi bi-check-circle-fill text-success" style="font-size: 5rem"></i>
            </div>
            <h5 class="fw-bold text-success mb-3">Hoàn tất!</h5>
            <p class="mb-0 text-dark">{{ successMessage }}</p>
          </div>
          <div class="modal-footer border-0 justify-content-center pb-4">
            <button
              type="button"
              class="btn btn-success btn-sm fw-semibold px-5"
              @click="closeSuccessModal"
            >
              <i class="bi bi-arrow-left me-2"></i>Quay về danh sách
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { Modal } from 'bootstrap'
import phieuGiamGiaService from '@/service/phieuGiamGiaService'

const props = defineProps({
  id: { type: [String, Number], default: null },
})

const router = useRouter()
const isEdit = computed(() => !!props.id)
const saving = ref(false)
const sendingEmail = ref(false)

let confirmSaveModal = null
let confirmSendModal = null
let successModal = null
const pendingVoucherCode = ref('')
const pendingCustomerCount = ref(0)
const pendingCustomerIds = ref([])
const onConfirmCallback = ref(null)
const successMessage = ref('')

const form = ref({
  maPhieuGiamGia: '',
  tenPhieuGiamGia: '',
  loaiGiam: 1,
  giaTriGiam: 0,
  dieuKienToiThieu: 0,
  dieuKienToiDa: 0,
  soLuongDung: null,
  ngayBatDau: '',
  ngayKetThuc: '',
  loaiPhieuGiamGia: 0,
})

const khachHang = ref([])
const customerSearch = ref('')
const selectedKhachHangIds = ref([])

const toasts = ref([])
const showToast = (msg, type = 'success') => {
  const id = Date.now()
  toasts.value.push({ id, message: msg, type })
  setTimeout(() => removeToast(id), type === 'danger' ? 6000 : 4000)
}
const removeToast = (id) => {
  toasts.value = toasts.value.filter((t) => t.id !== id)
}

const generateMaPhieu = async () => {
  try {
    const res = await phieuGiamGiaService.generateMaPhieu()
    const ma = res.data?.ma || res.data?.data?.ma || res.data
    form.value.maPhieuGiamGia =
      typeof ma === 'string' ? ma : `PGG${Math.floor(1000 + Math.random() * 9000)}`
  } catch (err) {
    console.error('Lỗi tạo mã phiếu:', err)
    form.value.maPhieuGiamGia = `PGG${Math.floor(1000 + Math.random() * 9000)}`
  }
}

const isCheckingDuplicate = ref(false)

const validate = async () => {
  const formValue = form.value;
  let dieuKienToiThieu = formValue.dieuKienToiThieu;
  let dieuKienToiDa = formValue.dieuKienToiDa || 0;

  // 1️⃣ Mã phiếu
  if (!formValue.maPhieuGiamGia?.trim()) {
    showToast('Vui lòng nhập mã phiếu!', 'danger');
    return false;
  }

  // 2️⃣ Tên phiếu
  if (!formValue.tenPhieuGiamGia?.trim()) {
    showToast('Vui lòng nhập tên phiếu!', 'danger');
    return false;
  }

  // 3️⃣ Giá trị giảm
  if (formValue.giaTriGiam === null || formValue.giaTriGiam === undefined || formValue.giaTriGiam <= 0) {
    showToast('Giá trị giảm phải lớn hơn 0!', 'danger');
    return false;
  }

  if (formValue.loaiGiam === 1 && formValue.giaTriGiam > 100) {
    showToast('Giảm theo % không được vượt quá 100%!', 'danger');
    return false;
  }
  if (formValue.loaiGiam === 0 && formValue.giaTriGiam > 10000000) {
    showToast('Giảm tiền mặt không được vượt quá 10.000.000₫!', 'danger');
    return false;
  }

  // 4️⃣ Điều kiện tối thiểu / tối đa
  if (dieuKienToiThieu === null || dieuKienToiThieu === undefined) {
    dieuKienToiThieu = formValue.loaiGiam === 0 ? 0 : null;
    if (dieuKienToiThieu === null) {
      showToast('Phải nhập giá trị tối thiểu!', 'danger');
      return false;
    }
  }
  if (dieuKienToiThieu < 0) {
    showToast('Giá trị tối thiểu không được âm!', 'danger');
    return false;
  }
  if (dieuKienToiDa < 0) {
    showToast('Giảm tối đa không được âm!', 'danger');
    return false;
  }

  if (formValue.loaiGiam === 0) {
    // Giảm tiền mặt → dieuKienToiDa luôn = 0
    dieuKienToiDa = 0;
    formValue.dieuKienToiDa = 0;
  } else {
    // Giảm %
    if (dieuKienToiThieu <= 0) {
      showToast('Điều kiện tối thiểu phải lớn hơn 0 khi giảm theo phần trăm!', 'danger');
      return false;
    }
    if (dieuKienToiDa <= 0) {
      showToast('Phải nhập giảm tối đa khi là phiếu giảm theo %!', 'danger');
      return false;
    }
    if (dieuKienToiThieu > dieuKienToiDa) {
      showToast('Giá trị tối thiểu không được lớn hơn giảm tối đa!', 'danger');
      return false;
    }

    const giaTriGiamThucTe = (formValue.giaTriGiam / 100) * dieuKienToiThieu;
    if (dieuKienToiDa < giaTriGiamThucTe) {
      showToast('Giảm tối đa phải lớn hơn hoặc bằng giá trị giảm thực tế!', 'danger');
      return false;
    }
  }

  // 5️⃣ Ngày bắt đầu & kết thúc
  if (!formValue.ngayBatDau || !formValue.ngayKetThuc) {
    showToast('Vui lòng chọn đầy đủ ngày bắt đầu và kết thúc!', 'danger');
    return false;
  }

  const startDate = new Date(formValue.ngayBatDau);
  const endDate = new Date(formValue.ngayKetThuc);
  if (isNaN(startDate) || isNaN(endDate)) {
    showToast('Ngày không hợp lệ!', 'danger');
    return false;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (startDate < today) {
    showToast('Ngày bắt đầu không được nhỏ hơn ngày hiện tại!', 'danger');
    return false;
  }
  if (endDate < startDate) {
    showToast('Ngày kết thúc phải sau ngày bắt đầu!', 'danger');
    return false;
  }

  // 6️⃣ Phiếu cá nhân
  if (formValue.loaiPhieuGiamGia === 1 && selectedKhachHangIds.value.length === 0) {
    showToast('Phiếu cá nhân phải chọn ít nhất 1 khách hàng!', 'danger');
    return false;
  }

  // 7️⃣ Kiểm tra trùng tên
  if (!isCheckingDuplicate.value) {
    isCheckingDuplicate.value = true;
    try {
      const ten = formValue.tenPhieuGiamGia.trim();
      const currentId = props.id;
      const res = await phieuGiamGiaService.checkTenPhieuTrung(ten, currentId);
      if (res.data?.exists === true) {
        showToast('Tên phiếu giảm giá đã tồn tại! Vui lòng chọn tên khác.', 'danger');
        return false;
      }
    } catch (err) {
      console.warn('Lỗi kiểm tra trùng tên:', err);
    } finally {
      isCheckingDuplicate.value = false;
    }
  }

  return true;
};




const openConfirmSaveModal = async () => {
  const isValid = await validate()
  if (!isValid) return // DỪNG NGAY, KHÔNG MỞ MODAL

  if (!form.value.maPhieuGiamGia?.trim() && !isEdit.value) {
    await generateMaPhieu()
  }

  nextTick(() => confirmSaveModal.show())
}

// === ĐÃ SỬA: confirmSave - XÓA event ở đây, chỉ reload khi KHÔNG gửi email ===
const confirmSave = async () => {
  // BỎ DÒNG NÀY: if (!validate()) return
  // → Vì đã validate ở openConfirmSaveModal rồi

  saving.value = true

  try {
    let soLuongDungFinal
    if (form.value.loaiPhieuGiamGia === 1) {
      soLuongDungFinal = 1
    } else {
      soLuongDungFinal = form.value.soLuongDung || null
    }

    const payload = {
      ma_phieu_giam_gia: form.value.maPhieuGiamGia.trim(),
      ten_phieu_giam_gia: form.value.tenPhieuGiamGia.trim(),
      loai_giam: form.value.loaiGiam,
      gia_tri_giam: Number(form.value.giaTriGiam),
      dieu_kien_toi_thieu: form.value.dieuKienToiThieu || null,
      dieu_kien_toi_da: form.value.dieuKienToiDa || null,
      so_luong_dung: soLuongDungFinal,
      ngay_bat_dau: form.value.ngayBatDau,
      ngay_ket_thuc: form.value.ngayKetThuc,
      loai_phieu_giam_gia: form.value.loaiPhieuGiamGia,
      khach_hang_ids: form.value.loaiPhieuGiamGia === 1 ? selectedKhachHangIds.value : [],
    }

    const res = await phieuGiamGiaService.save(payload, isEdit.value ? props.id : null)
    const savedMa =
      res.data?.ma_phieu_giam_gia || res.data?.data?.ma_phieu_giam_gia || payload.ma_phieu_giam_gia
    pendingVoucherCode.value = String(savedMa)
    confirmSaveModal.hide()

    // === Nếu là phiếu cá nhân + có khách → mở modal gửi email ===
    if (form.value.loaiPhieuGiamGia === 1 && selectedKhachHangIds.value.length > 0) {
      pendingCustomerCount.value = selectedKhachHangIds.value.length
      pendingCustomerIds.value = selectedKhachHangIds.value
      onConfirmCallback.value = sendVoucherEmail
      await nextTick()
      confirmSendModal.show()
      return
    }

    // === Nếu KHÔNG gửi email → hiển thị modal + reload ===
    successMessage.value = isEdit.value
      ? `Phiếu giảm giá "${form.value.tenPhieuGiamGia}" đã được cập nhật thành công!`
      : `Phiếu giảm giá "${form.value.tenPhieuGiamGia}" đã được thêm thành công và sẽ hiển thị ở đầu danh sách!`

    await nextTick()
    successModal.show()

    // Gửi event reload (chỉ khi KHÔNG gửi email)
    if (!isEdit.value) {
      const event = new CustomEvent('phieu-added', {
        detail: { reloadToPage1: true },
        bubbles: true,
        composed: true,
      })
      document.dispatchEvent(event)
    }
  } catch (err) {
    const msg = err.response?.data?.message || 'Lỗi lưu phiếu!'
    showToast(msg, 'danger')
  } finally {
    saving.value = false
  }
}

// === ĐÃ SỬA: sendVoucherEmail - TỰ ĐỘNG VỀ TRANG 1, KHÔNG MODAL, KHÔNG ĐỨNG HÌNH ===
const sendVoucherEmail = async () => {
  sendingEmail.value = true
  try {
    await phieuGiamGiaService.sendVoucherEmail(pendingVoucherCode.value, pendingCustomerIds.value)

    // Gửi event reload DUY NHẤT
    const event = new CustomEvent('phieu-added', {
      detail: { reloadToPage1: true },
      bubbles: true,
      composed: true,
    })
    document.dispatchEvent(event)

    // Đóng modal
    confirmSendModal.hide()
    successModal.hide()

    // Chuyển trang ngay lập tức
    router.push('/phieu-giam-gia')

    // Toast thành công
    setTimeout(() => {
      showToast(
        `Đã gửi voucher thành công đến ${pendingCustomerCount.value} khách hàng! Phiếu mới ở đầu trang 1.`,
        'success',
      )
    }, 300)
  } catch (err) {
    showToast(err.response?.data?.message || 'Lỗi gửi email!', 'danger')
  } finally {
    sendingEmail.value = false
  }
}

const confirmSend = () => onConfirmCallback.value?.()

// === ĐÃ SỬA: closeSuccessModal - Đảm bảo về danh sách ===
const closeSuccessModal = () => {
  successModal.hide()
  router.push('/phieu-giam-gia')
}

const filteredKhachHang = computed(() =>
  khachHang.value.filter((kh) =>
    `${kh.ten_khach_hang} ${kh.email} ${kh.so_dien_thoai || ''}`
      .toLowerCase()
      .includes(customerSearch.value.toLowerCase()),
  ),
)

const selectAllChecked = computed(
  () =>
    filteredKhachHang.value.length > 0 &&
    filteredKhachHang.value.every((kh) => selectedKhachHangIds.value.includes(kh.id)),
)

const toggleSelectAll = () => {
  if (selectAllChecked.value) {
    selectedKhachHangIds.value = selectedKhachHangIds.value.filter(
      (id) => !filteredKhachHang.value.some((kh) => kh.id === id),
    )
  } else {
    const newIds = filteredKhachHang.value
      .filter((kh) => !selectedKhachHangIds.value.includes(kh.id))
      .map((kh) => kh.id)
    selectedKhachHangIds.value = [...selectedKhachHangIds.value, ...newIds]
  }
}

const loadData = async () => {
  if (!isEdit.value) return
  try {
    const res = await phieuGiamGiaService.getById(props.id)
    const p = res.data?.data || res.data

    const formatDate = (dateStr) => {
      if (!dateStr) return ''
      const d = new Date(dateStr)
      if (isNaN(d)) return ''
      const year = d.getFullYear()
      const month = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    }

    form.value = {
      maPhieuGiamGia: String(p.ma_phieu_giam_gia || ''),
      tenPhieuGiamGia: p.ten_phieu_giam_gia || '',
      loaiGiam: p.loai_giam ?? 1,
      giaTriGiam: p.gia_tri_giam ?? 0,
      dieuKienToiThieu: p.dieu_kien_toi_thieu ?? 0,
      dieuKienToiDa: p.dieu_kien_toi_da ?? 0,
      soLuongDung: p.so_luong_dung ?? null,
      ngayBatDau: formatDate(p.ngay_bat_dau),
      ngayKetThuc: formatDate(p.ngay_ket_thuc),
      loaiPhieuGiamGia: Number(p.loai_phieu_giam_gia ?? 0),
    }

    selectedKhachHangIds.value =
      p.loai_phieu_giam_gia === 1 && Array.isArray(p.khach_hang_ids) ? p.khach_hang_ids : []
  } catch (err) {
    showToast('Không thể tải dữ liệu!', 'danger')
  }
}

watch(
  () => form.value.loaiPhieuGiamGia,
  (newVal) => {
    if (newVal === 0) {
      selectedKhachHangIds.value = []
    }
  },
)

watch(
  () => form.value.ngayBatDau,
  (newVal) => {
    if (form.value.ngayKetThuc && newVal > form.value.ngayKetThuc) {
      form.value.ngayKetThuc = ''
    }
  },
)

onMounted(async () => {
  try {
    const res = await phieuGiamGiaService.getKhachHang()
    khachHang.value = res.data || []
  } catch {
    showToast('Lỗi tải danh sách khách hàng!', 'danger')
  }

  await loadData()

  nextTick(() => {
    confirmSaveModal = new Modal('#confirmSaveModal')
    confirmSendModal = new Modal('#confirmSendModal')
    successModal = new Modal('#successModal')

    document.getElementById('confirmSaveModal').addEventListener('hidden.bs.modal', () => {
      if (!saving.value) showToast('Đã hủy thao tác lưu.', 'info')
    })

    document.getElementById('confirmSendModal').addEventListener('hidden.bs.modal', () => {
      if (!sendingEmail.value) {
        showToast('Đã hủy gửi email voucher.', 'info')
        router.push('/phieu-giam-gia')
      }
    })
  })
})
</script>

<style scoped>
.card {
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}
.form-label {
  font-weight: 600;
  font-size: 0.9rem;
  color: #333;
  margin-bottom: 0.5rem;
}
.form-control,
.form-select {
  border: 1.5px solid #ced4da;
  border-radius: 6px;
  font-size: 0.9rem;
  padding: 0.5rem 0.75rem;
}
.form-control:focus,
.form-select:focus {
  border-color: #ffc107;
  box-shadow: 0 0 0 0.2rem rgba(255, 193, 7, 0.25);
}
.input-group-text {
  background-color: #f8f9fa;
  border: 1.5px solid #ced4da;
  font-weight: 600;
  color: #495057;
}
.btn-sm {
  font-size: 0.875rem;
  padding: 0.375rem 0.75rem;
  border-radius: 6px;
}
.btn-outline-secondary {
  border: 1.5px solid #6c757d;
  color: #6c757d;
}
.btn-outline-secondary:hover {
  background-color: #6c757d;
  color: white;
}
.btn-warning {
  background-color: #ffc107;
  border: none;
  color: #212529;
  font-weight: 600;
}
.btn-warning:hover {
  background-color: #e0a800;
  color: #212529;
}
.btn-success {
  background-color: #28a745;
  border: none;
  color: white;
  font-weight: 600;
}
.btn-success:hover {
  background-color: #218838;
}
.table-sm th,
.table-sm td {
  padding: 0.5rem 0.75rem !important;
  font-size: 0.875rem;
}
.table-sm th {
  background-color: #f8f9fa;
  font-weight: 600;
  color: #333;
}
.table-sm tbody tr:hover {
  background-color: #fffdf0;
}
.form-check-input {
  width: 1.1em;
  height: 1.1em;
  margin-top: 0.15em;
}
.form-check-input:checked {
  background-color: #ffc107;
  border-color: #ffc107;
}
.toast {
  border-radius: 8px;
  min-width: 300px;
}
.bg-success {
  background-color: #28a745 !important;
}
.bg-danger {
  background-color: #dc3545 !important;
}
.bg-info {
  background-color: #17a2b8 !important;
}
.modal-content {
  border-radius: 12px;
}
.modal-header .btn-close {
  filter: invert(1);
}
.modal-header.bg-info .btn-close-white {
  filter: brightness(0) invert(1);
}
.success-animation {
  animation: scaleIn 0.5s ease-in-out;
}
@keyframes scaleIn {
  0% {
    transform: scale(0);
    opacity: 0;
  }
  50% {
    transform: scale(1.1);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
