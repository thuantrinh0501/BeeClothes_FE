<template>
  <div class="chi-tiet-hoa-don-page py-6 bg-gradient-to-b from-gray-50 to-white min-h-screen">
    <div class="container-fluid px-3 px-md-4 px-lg-5" style="max-width: 1500px; margin: 0 auto">
      <!-- Top Header -->
      <div class="d-flex justify-content-between align-items-center mb-5">
        <div></div>
        <button @click="goBack" class="btn btn-outline-secondary d-flex align-items-center gap-2">
          <i class="bi bi-arrow-left"></i> Quay Lại
        </button>
      </div>

      <!-- Loading hoặc không có dữ liệu -->
      <div v-if="!hoaDon" class="text-center py-10">
        <div class="spinner-border text-emerald-600" role="status"></div>
        <p class="mt-3 text-muted">Không có dữ liệu hóa đơn.</p>
      </div>

      <!-- Nội dung chính: 2 cột -->
      <div v-else class="row g-4 animate__animated animate__fadeIn">
        <!-- CỘT TRÁI: 70% -->
        <div class="col-lg-8">
          <!-- 1. Timeline Trạng Thái -->
          <div class="card border shadow-sm rounded-3 mb-4">
            <div class="card-body p-4">
              <h3
                class="card-title text-lg font-semibold text-gray-700 mb-4 d-flex align-items-center gap-2"
              >
                <i class="bi bi-clock-history"></i> Trạng thái đơn hàng
              </h3>

              <!-- NÚT ĐỔI TRẠNG THÁI -->
              <div class="d-flex justify-content-end mb-3">
                <button
                  v-if="currentStep < 3"
                  class="btn btn-sm"
                  :class="getActionBtnClass()"
                  @click="openConfirmModal"
                >
                  {{ getActionBtnLabel() }}
                </button>
              </div>

              <div class="timeline-container">
                <div class="timeline">
                  <!-- 0. Chờ thanh toán -->
                  <div
                    class="timeline-item"
                    :class="{ active: currentStep >= 0, completed: currentStep > 0 }"
                  >
                    <div class="timeline-dot">
                      <i
                        class="bi"
                        :class="currentStep > 0 ? 'bi-check-lg' : 'bi-hourglass-split'"
                      ></i>
                    </div>
                    <div class="timeline-content">
                      <div class="timeline-label">Chờ thanh toán</div>
                      <div class="timeline-date">
                        {{
                          hoaDon.trang_thai
                            ? formatDateTime(hoaDon.ngay_tao_hoa_don)
                            : 'Đang chờ...'
                        }}
                      </div>
                    </div>
                  </div>

                  <!-- 1. Đã thanh toán -->
                  <div
                    class="timeline-item"
                    :class="{ active: currentStep >= 1, completed: currentStep > 1 }"
                  >
                    <div class="timeline-dot">
                      <i class="bi" :class="currentStep > 1 ? 'bi-check-lg' : 'bi-credit-card'"></i>
                    </div>
                    <div class="timeline-content">
                      <div class="timeline-label">Đã thanh toán</div>
                      <div class="timeline-date">
                        {{
                          hoaDon.ngay_thanh_toan_hoa_don
                            ? formatDateTime(hoaDon.ngay_thanh_toan_hoa_don)
                            : 'Chưa thanh toán'
                        }}
                      </div>
                    </div>
                  </div>

                  <!-- 2. Chờ giao hàng -->
                  <div
                    class="timeline-item"
                    :class="{ active: currentStep >= 2, completed: currentStep > 2 }"
                  >
                    <div class="timeline-dot">
                      <i class="bi" :class="currentStep > 2 ? 'bi-check-lg' : 'bi-truck'"></i>
                    </div>
                    <div class="timeline-content">
                      <div class="timeline-label">Chờ giao hàng</div>
                      <div class="timeline-date">
                        {{
                          hoaDon.ngay_mong_muon_giao_hang
                            ? formatDateTime(hoaDon.ngay_mong_muon_giao_hang)
                            : 'Chưa xác định'
                        }}
                      </div>
                    </div>
                  </div>

                  <!-- 3. Đã giao hàng -->
                  <div class="timeline-item" :class="{ active: currentStep >= 3 }">
                    <div class="timeline-dot">
                      <i class="bi bi-box-seam"></i>
                    </div>
                    <div class="timeline-content">
                      <div class="timeline-label">Đã giao hàng</div>
                      <div class="timeline-date">
                        {{
                          hoaDon.ngay_giao_hang
                            ? formatDateTime(hoaDon.ngay_giao_hang)
                            : 'Chưa giao'
                        }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 2. Thông tin khách hàng & Giao hàng -->
          <div class="row g-3 mb-4">
            <div class="col-md-6">
              <div class="card border shadow-sm rounded-3 h-100">
                <div class="card-body p-4">
                  <h5
                    class="card-title text-md font-semibold text-gray-700 mb-3 d-flex align-items-center gap-2"
                  >
                    <i class="bi bi-person"></i> Khách Hàng
                  </h5>
                  <div class="info-row">
                    <span class="info-label">Tên:</span>
                    <span class="info-value">{{ hoaDon.ten_khach_hang || 'N/A' }}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">Mã KH:</span>
                    <span class="info-value">{{ hoaDon.ma_khach_hang || 'N/A' }}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">SĐT:</span>
                    <span class="info-value">{{ hoaDon.so_dien_thoai_khach_hang || 'N/A' }}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">Email:</span>
                    <span class="info-value">{{ hoaDon.email_khach_hang || 'N/A' }}</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="col-md-6">
              <div class="card border shadow-sm rounded-3 h-100">
                <div class="card-body p-4">
                  <h5
                    class="card-title text-md font-semibold text-gray-700 mb-3 d-flex align-items-center gap-2"
                  >
                    <i class="bi bi-truck"></i> Giao Hàng
                  </h5>
                  <div class="info-row">
                    <span class="info-label">Địa chỉ:</span>
                    <span class="info-value text-end">
                      {{ hoaDon.dia_chi_cu_the || 'N/A' }}<br />
                      <small>{{ hoaDon.xa_phuong || '' }}, {{ hoaDon.tinh_thanh_pho || '' }}</small>
                    </span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">Ngày giao:</span>
                    <span class="info-value">{{
                      formatDateTime(hoaDon.ngay_giao_hang) || 'Chưa giao'
                    }}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">Mong muốn:</span>
                    <span class="info-value">{{
                      formatDateTime(hoaDon.ngay_mong_muon_giao_hang) || 'N/A'
                    }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 3. Chi tiết sản phẩm -->
          <div class="card border shadow-sm rounded-3">
            <div class="card-body p-4">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <h5
                  class="card-title text-md font-semibold text-gray-700 m-0 d-flex align-items-center gap-2"
                >
                  <i class="bi bi-cart"></i> Sản Phẩm
                </h5>
                <button
                  @click="addProduct"
                  v-if="!hoaDon.trang_thai"
                  class="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
                >
                  <i class="bi bi-plus-lg"></i> Thêm
                </button>
              </div>
              <div class="table-responsive">
                <table class="table table-hover align-middle">
                  <thead class="bg-emerald-100">
                    <tr>
                      <th class="p-2">STT</th>
                      <th class="p-2">Ảnh</th>
                      <th class="p-2">Mã CT</th>
                      <th class="p-2">Sản Phẩm</th>
                      <th class="p-2">SL</th>
                      <th class="p-2">Giá</th>
                      <th class="p-2">Tổng</th>
                      <th class="p-2">Màu</th>
                      <th class="p-2">Size</th>
                      <th class="p-2">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(ct, i) in hoaDonChiTietList" :key="ct.id">
                      <td class="p-2">{{ i + 1 }}</td>
                      <td class="p-2">
                        <img
                          :src="ct.anh_san_pham || 'https://placehold.co/50x50'"
                          class="rounded"
                          style="width: 50px; height: 50px; object-fit: cover"
                        />
                      </td>
                      <td class="p-2">{{ ct.ma_hoa_don_chi_tiet || 'N/A' }}</td>
                      <td class="p-2">{{ ct.ten_san_pham || 'N/A' }}</td>
                      <td class="p-2">{{ ct.so_luong || 0 }}</td>
                      <td class="p-2">{{ formatCurrency(ct.gia_ban) }}</td>
                      <td class="p-2 text-emerald-600 fw-bold">
                        {{ formatCurrency(ct.tong_tien) }}
                      </td>
                      <td class="p-2">{{ ct.ten_mau_sac || 'N/A' }}</td>
                      <td class="p-2">{{ ct.ten_kich_co || 'N/A' }}</td>
                      <td class="p-2">
                        <button
                          v-if="!hoaDon.trang_thai"
                          @click="openDeleteConfirm(ct)"
                          class="btn btn-sm btn-outline-danger d-flex align-items-center gap-1"
                          :disabled="hoaDon.trang_thai === 1"
                          title="Xóa khỏi hóa đơn"
                        >
                          <i class="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                    <tr v-if="!hoaDonChiTietList.length">
                      <td colspan="10" class="text-center text-muted py-3">Chưa có sản phẩm</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <!-- CỘT PHẢI: 30% -->
        <div class="col-lg-4">
          <!-- Tổng kết thanh toán -->
          <div class="card border shadow-sm rounded-3 mb-4">
            <div class="card-body p-4">
              <h5 class="card-title text-md font-semibold text-gray-700 mb-3">
                <i class="bi bi-receipt"></i> Tổng Kết
              </h5>
              <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="info-label">Tổng tiền hàng:</span>
                <span class="info-value fw-medium">{{ formatCurrency(subTotal) }}</span>
              </div>
              <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="info-label">Giảm giá:</span>
                <span class="info-value text-success fw-medium"
                  >-{{ formatCurrency(giamGia) }}</span
                >
              </div>
              <div class="d-flex justify-content-between align-items-center mb-3">
                <span class="info-label">Phí vận chuyển:</span>
                <span class="info-value fw-medium">{{
                  formatCurrency(hoaDon.phi_van_chuyen || 0)
                }}</span>
              </div>
              <div class="border-top pt-3">
                <div class="d-flex justify-content-between align-items-baseline">
                  <span class="info-label fw-bold fs-5">Tổng tiền:</span>
                  <div class="text-end">
                    <div class="fw-bold text-warning" style="font-size: 1.75rem; line-height: 1.2">
                      {{ formatCurrency(hoaDon.tong_tien_sau_giam) }}
                    </div>
                    <small class="text-muted d-block">
                      {{ hoaDon.trang_thai === 1 ? 'Đã thanh toán' : 'Chưa thanh toán' }}
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Lịch sử (dùng lich_su_hoa_don) -->
          <div class="card border shadow-sm rounded-3 mb-4">
            <div class="card-body p-4">
              <h5 class="card-title text-md font-semibold text-gray-700 mb-3">
                <i class="bi bi-clock-history"></i> Lịch Sử
              </h5>
              <div v-if="lichSuList.length" class="text-sm">
                <div
                  v-for="ls in lichSuList"
                  :key="ls.id"
                  class="d-flex justify-content-between align-items-center py-1 border-bottom"
                >
                  <div>
                    <div class="fw-semibold">{{ ls.thao_tac }}</div>
                    <small class="text-muted">{{ formatDateTime(ls.thoi_gian_thuc_hien) }}</small>
                  </div>
                  <div class="text-end">
                    <small class="text-muted">{{ ls.noi_dung_thao_tac }}</small>
                  </div>
                </div>
              </div>
              <p v-else class="text-muted text-center py-3 m-0">Chưa có lịch sử</p>
            </div>
          </div>

          <!-- Hành động -->
          <div class="card border shadow-sm rounded-3">
            <div class="card-body p-4 text-center">
              <h5 class="card-title text-md font-semibold text-gray-700 mb-4">
                <i class="bi bi-gear"></i> Hành Động
              </h5>
              <div class="d-grid gap-2">
                <button
                  @click="openPreview"
                  class="btn btn-success d-flex align-items-center justify-content-center gap-2"
                >
                  <i class="bi bi-file-earmark-pdf"></i> In Hóa Đơn
                </button>
                <button
                  v-if="!hoaDon.trang_thai"
                  @click="editInvoice"
                  class="btn btn-warning d-flex align-items-center justify-content-center gap-2"
                >
                  <i class="bi bi-pencil"></i> Chỉnh Sửa
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- MODAL XEM TRƯỚC -->
      <Teleport to="body">
        <div v-if="showPreview" class="invoice-preview-modal" @click.self="closePreview">
          <div class="modal-content">
            <div class="modal-header">
              <h5>Xem trước hóa đơn</h5>
              <button @click="closePreview" class="btn-close"></button>
            </div>
            <div class="modal-body" ref="previewBody">
              <InvoicePDF :hoaDon="hoaDon" :chiTietList="hoaDonChiTietList" />
            </div>
            <div class="modal-footer">
              <button @click="printFromPreview" class="btn btn-success">
                <i class="bi bi-download"></i> Tải PDF
              </button>
              <button @click="closePreview" class="btn btn-secondary">Đóng</button>
            </div>
          </div>
        </div>
      </Teleport>

      <!-- MODAL THÊM SẢN PHẨM -->
      <Teleport to="body">
        <div v-if="showAddProductModal" class="modal-backdrop" @click.self="closeAddProduct">
          <div class="modal-dialog modal-lg">
            <div class="modal-content">
              <div class="modal-header">
                <h5 class="modal-title">Thêm sản phẩm vào hóa đơn</h5>
                <button @click="closeAddProduct" class="btn-close"></button>
              </div>
              <div class="modal-body">
                <div class="mb-3">
                  <input
                    v-model="searchQuery"
                    @input="applyFilters"
                    type="text"
                    class="form-control"
                    placeholder="Tìm sản phẩm theo tên, mã..."
                  />
                </div>
                <div class="row g-2 mb-3">
                  <div class="col-md-4">
                    <select
                      v-model="filterMauSac"
                      @change="applyFilters"
                      class="form-select form-select-sm"
                    >
                      <option value="">Tất cả màu</option>
                      <option v-for="mau in mauSacOptions" :key="mau" :value="mau">
                        {{ mau }}
                      </option>
                    </select>
                  </div>
                  <div class="col-md-4">
                    <select
                      v-model="filterKichCo"
                      @change="applyFilters"
                      class="form-select form-select-sm"
                    >
                      <option value="">Tất cả size</option>
                      <option v-for="size in kichCoOptions" :key="size" :value="size">
                        {{ size }}
                      </option>
                    </select>
                  </div>
                  <div class="col-md-4">
                    <select
                      v-model="filterGia"
                      @change="applyFilters"
                      class="form-select form-select-sm"
                    >
                      <option value="">Tất cả giá</option>
                      <option value="0-50000">Dưới 50K</option>
                      <option value="50000-150000">50K - 150k</option>
                      <option value="150000-200000">150k - 200k</option>
                      <option value="200000">200k Trở lên</option>
                    </select>
                  </div>
                </div>
                <div class="table-responsive" style="max-height: 400px">
                  <table class="table table-hover">
                    <thead class="table-light sticky-top">
                      <tr>
                        <th>Ảnh</th>
                        <th>Mã</th>
                        <th>Tên</th>
                        <th>Màu</th>
                        <th>Size</th>
                        <th>Giá</th>
                        <th>SL tồn</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="sp in filteredChiTietSP" :key="sp.id">
                        <td>
                          <img
                            :src="
                              sp.duong_dan_anh || sp.anh_san_pham || 'https://placehold.co/40x40'
                            "
                            class="rounded"
                            style="width: 40px; height: 40px; object-fit: cover"
                          />
                        </td>
                        <td class="small">{{ sp.ma_chi_tiet_san_pham }}</td>
                        <td class="small">{{ sp.ten_san_pham }}</td>
                        <td class="small">{{ sp.ten_mau_sac }}</td>
                        <td class="small">{{ sp.ten_kich_co }}</td>
                        <td class="small text-success">{{ formatCurrency(sp.gia_ban) }}</td>
                        <td class="small text-center">{{ sp.so_luong }}</td>
                        <td>
                          <button
                            @click="selectProduct(sp)"
                            class="btn btn-sm btn-outline-primary"
                            :disabled="sp.so_luong <= 0"
                          >
                            Chọn
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div v-if="selectedProduct" class="border rounded p-3 mt-3 bg-light">
                  <div class="d-flex justify-content-between align-items-center">
                    <div>
                      <strong>{{ selectedProduct.ten_san_pham }}</strong
                      ><br />
                      <small>
                        {{ selectedProduct.ten_mau_sac }} - {{ selectedProduct.ten_kich_co }} -
                        {{ formatCurrency(selectedProduct.gia_ban) }}
                      </small>
                    </div>
                    <div class="d-flex align-items-center gap-2">
                      <button @click="decreaseQty" class="btn btn-sm btn-outline-secondary">
                        -
                      </button>
                      <input
                        v-model.number="selectedQty"
                        type="number"
                        class="form-control form-control-sm text-center"
                        style="width: 60px"
                        min="1"
                        :max="selectedProduct._originalStock || selectedProduct.so_luong"
                      />
                      <button @click="increaseQty" class="btn btn-sm btn-outline-secondary">
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <div class="modal-footer">
                <button @click="closeAddProduct" class="btn btn-secondary">Hủy</button>
                <button
                  @click="confirmAddProduct"
                  class="btn btn-primary"
                  :disabled="!selectedProduct || selectedQty < 1"
                >
                  Thêm vào hóa đơn
                </button>
              </div>
            </div>
          </div>
        </div>
      </Teleport>

      <!-- MODAL XÓA -->
      <Teleport to="body">
        <div v-if="showDeleteModal" class="modal-backdrop" @click.self="closeDeleteModal">
          <div class="modal-dialog modal-md">
            <div class="modal-content">
              <div class="modal-header bg-danger text-white">
                <h5 class="modal-title"><i class="bi bi-exclamation-triangle"></i> Xác nhận xóa</h5>
                <button @click="closeDeleteModal" class="btn-close btn-close-white"></button>
              </div>
              <div class="modal-body">
                <p>Bạn có chắc chắn muốn <strong>xóa sản phẩm</strong> này khỏi hóa đơn?</p>
                <div class="border rounded p-3 bg-light d-flex align-items-center gap-3">
                  <img
                    :src="productToDelete?.anh_san_pham || 'https://placehold.co/50x50'"
                    class="rounded"
                    style="width: 50px; height: 50px; object-fit: cover"
                  />
                  <div>
                    <strong>{{ productToDelete?.ten_san_pham }}</strong
                    ><br />
                    <small>
                      {{ productToDelete?.ten_mau_sac }} - {{ productToDelete?.ten_kich_co }} ×
                      {{ productToDelete?.so_luong }} =
                      {{ formatCurrency(productToDelete?.tong_tien) }}
                    </small>
                  </div>
                </div>
              </div>
              <div class="modal-footer">
                <button @click="closeDeleteModal" class="btn btn-secondary">Hủy</button>
                <button @click="confirmDelete" class="btn btn-danger">
                  <i class="bi bi-trash"></i> Xóa
                </button>
              </div>
            </div>
          </div>
        </div>
      </Teleport>

      <!-- MODAL XÁC NHẬN ĐỔI TRẠNG THÁI -->
      <Teleport to="body">
        <div v-if="showConfirmModal" class="modal-backdrop" @click.self="closeConfirmModal">
          <div class="modal-dialog modal-sm">
            <div class="modal-content">
              <div class="modal-header">
                <h5 class="modal-title">Xác nhận</h5>
                <button class="btn-close" @click="closeConfirmModal"></button>
              </div>
              <div class="modal-body text-center">
                <p class="mb-0">
                  Bạn có chắc muốn <strong>{{ confirmMessage }}</strong
                  >?
                </p>
              </div>
              <div class="modal-footer justify-content-center">
                <button @click="closeConfirmModal" class="btn btn-secondary btn-sm">Hủy</button>
                <button @click="confirmAction" class="btn btn-primary btn-sm">Xác nhận</button>
              </div>
            </div>
          </div>
        </div>
      </Teleport>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, nextTick, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import { useToast } from 'vue-toastification'
import html2pdf from 'html2pdf.js'
import InvoicePDF from '@/components/hoadon/InvoicePDF.vue'

const route = useRoute()
const router = useRouter()
const toast = useToast()

// DỮ LIỆU
const hoaDon = ref(null)
const hoaDonChiTietList = ref([])
const lichSuList = ref([])
const showPreview = ref(false)
const previewBody = ref(null)
const showAddProductModal = ref(false)
const chiTietSanPhamList = ref([])
const filteredChiTietSP = ref([])
const searchQuery = ref('')
const selectedProduct = ref(null)
const selectedQty = ref(1)
const showDeleteModal = ref(false)
const productToDelete = ref(null)

// TỒN KHO ẢO
const updatePreviewStock = (productId, newStock) => {
  const product = chiTietSanPhamList.value.find((p) => p.id === productId)
  if (product) {
    if (!product._originalStock) product._originalStock = product.so_luong
    product.so_luong = newStock
    const filtered = filteredChiTietSP.value.find((p) => p.id === productId)
    if (filtered) filtered.so_luong = newStock
  }
}

watch([selectedProduct, selectedQty], ([newProduct, newQty]) => {
  if (newProduct && newQty > 0) {
    const original = newProduct._originalStock || newProduct.so_luong
    updatePreviewStock(newProduct.id, Math.max(0, original - newQty))
  }
})

// TRẠNG THÁI
const currentStep = computed(() => {
  if (!hoaDon.value) return -1
  if (!hoaDon.value.trang_thai) return 0
  if (!hoaDon.value.ngay_mong_muon_giao_hang) return 1
  if (!hoaDon.value.ngay_giao_hang) return 2
  return 3
})

const getActionBtnLabel = () => {
  const step = currentStep.value
  if (step === 0) return 'Xác nhận thanh toán'
  if (step === 1) return 'Xác nhận lấy hàng'
  if (step === 2) return 'Xác nhận giao thành công'
  return ''
}

const getActionBtnClass = () => {
  const step = currentStep.value
  if (step === 0) return 'btn-warning'
  if (step === 1) return 'btn-info'
  if (step === 2) return 'btn-primary'
  return 'btn-secondary'
}

// MODAL XÁC NHẬN
const showConfirmModal = ref(false)
const confirmMessage = ref('')
const openConfirmModal = () => {
  const map = {
    0: 'xác nhận thanh toán',
    1: 'xác nhận lấy hàng',
    2: 'xác nhận giao hàng thành công',
  }
  confirmMessage.value = map[currentStep.value]
  showConfirmModal.value = true
}
const confirmAction = async () => {
  const step = currentStep.value
  try {
    if (step === 0) {
      await axios.post(`http://localhost:5000/api/hoa-don/toggle-payment/${hoaDon.value.id}`)
    } else if (step === 1 || step === 2) {
      await axios.post(`http://localhost:5000/api/hoa-don/xac-nhan-giao-hang/${hoaDon.value.id}`)
    }
    await fetchAll()
    toast.success('Cập nhật thành công!')
  } catch (err) {
    toast.error(err.response?.data?.message || 'Lỗi hệ thống')
  } finally {
    closeConfirmModal()
  }
}
const closeConfirmModal = () => {
  showConfirmModal.value = false
}

// TÍNH TOÁN
const giamGia = computed(() => {
  const total = subTotal.value
  const final = hoaDon.value?.tong_tien_sau_giam || 0
  const shipping = hoaDon.value?.phi_van_chuyen || 0
  return total + shipping - final
})
const subTotal = computed(() => {
  return hoaDonChiTietList.value.reduce((sum, item) => sum + (item.tong_tien || 0), 0)
})

// LOAD DỮ LIỆU
const fetchAll = async () => {
  await fetchHoaDonDetail(route.params.id)
  await fetchLichSu()
}
const fetchHoaDonDetail = async (id) => {
  try {
    const res = await axios.get(`http://localhost:5000/api/hoa-don/chi-tiet/${id}`)
    hoaDon.value = res.data.hoaDon
    hoaDonChiTietList.value = res.data.hoaDonChiTietList.map((item) => ({
      ...item,
      duong_dan_anh: item.duong_dan_anh || 'https://placehold.co/50x50',
    }))
  } catch (err) {
    toast.error('Không thể tải chi tiết!')
  }
}
const fetchLichSu = async () => {
  try {
    const res = await axios.get(
      `http://localhost:5000/api/hoa-don/lich-su-hoa-don/hoa-don/${route.params.id}`,
    )
    lichSuList.value = res.data
  } catch (err) {
    console.error('Lỗi lấy lịch sử:', err)
  }
}
const fetchChiTietSanPham = async () => {
  try {
    const res = await axios.get('http://localhost:5000/api/bien-the')
    chiTietSanPhamList.value = res.data.map((item) => ({
      id: item.id,
      ma_chi_tiet_san_pham: item.ma_chi_tiet_san_pham,
      ten_san_pham: item.ten_san_pham,
      ten_mau_sac: item.ten_mau_sac,
      ten_kich_co: item.ten_kich_co,
      gia_ban: item.gia_ban,
      so_luong: item.so_luong,
      duong_dan_anh: item.duong_dan_anh || 'https://placehold.co/50x50',
    }))
    filteredChiTietSP.value = [...chiTietSanPhamList.value]
  } catch (err) {
    toast.error('Không tải được sản phẩm!')
  }
}

// LỌC SẢN PHẨM
const filterMauSac = ref('')
const filterKichCo = ref('')
const filterGia = ref('')
const mauSacOptions = computed(() => {
  const set = new Set(chiTietSanPhamList.value.map((sp) => sp.ten_mau_sac).filter(Boolean))
  return Array.from(set).sort()
})
const kichCoOptions = computed(() => {
  const set = new Set(chiTietSanPhamList.value.map((sp) => sp.ten_kich_co).filter(Boolean))
  return Array.from(set).sort()
})
const applyFilters = () => {
  let filtered = chiTietSanPhamList.value
  const q = searchQuery.value.toLowerCase()
  if (q) {
    filtered = filtered.filter(
      (sp) =>
        sp.ten_san_pham.toLowerCase().includes(q) ||
        sp.ma_chi_tiet_san_pham.toLowerCase().includes(q),
    )
  }
  if (filterMauSac.value) filtered = filtered.filter((sp) => sp.ten_mau_sac === filterMauSac.value)
  if (filterKichCo.value) filtered = filtered.filter((sp) => sp.ten_kich_co === filterKichCo.value)
  if (filterGia.value) {
    const [min, max] = filterGia.value.split('-').map(Number)
    filtered = filtered.filter((sp) => {
      const gia = Number(sp.gia_ban)
      return max ? gia >= min && gia <= max : gia >= min
    })
  }
  filteredChiTietSP.value = filtered
}

// THÊM SẢN PHẨM
const addProduct = () => {
  selectedProduct.value = null
  selectedQty.value = 1
  searchQuery.value = ''
  filterMauSac.value = ''
  filterKichCo.value = ''
  filterGia.value = ''
  applyFilters()
  showAddProductModal.value = true
}
const selectProduct = (sp) => {
  if (selectedProduct.value && selectedProduct.value._originalStock !== undefined) {
    updatePreviewStock(selectedProduct.value.id, selectedProduct.value._originalStock)
  }
  selectedProduct.value = sp
  selectedQty.value = 1
  if (!sp._originalStock) sp._originalStock = sp.so_luong
}
const increaseQty = () => {
  const max = selectedProduct.value._originalStock || selectedProduct.value.so_luong
  if (selectedQty.value < max) selectedQty.value++
}
const decreaseQty = () => {
  if (selectedQty.value > 1) selectedQty.value--
}
const confirmAddProduct = async () => {
  const payload = {
    hoa_don_id: hoaDon.value.id,
    chi_tiet_san_pham_id: selectedProduct.value.id,
    so_luong: Number(selectedQty.value),
    gia_ban: Number(selectedProduct.value.gia_ban),
  }
  try {
    await axios.post('http://localhost:5000/api/hoa-don/chi-tiet', payload)
    await fetchAll()
    toast.success('Đã thêm sản phẩm! Tồn kho đã cập nhật vĩnh viễn!')
    closeAddProduct()
  } catch (err) {
    toast.error(err.response?.data?.message || 'Lỗi thêm sản phẩm')
  }
}
const closeAddProduct = () => {
  if (selectedProduct.value && selectedProduct.value._originalStock !== undefined) {
    updatePreviewStock(selectedProduct.value.id, selectedProduct.value._originalStock)
  }
  showAddProductModal.value = false
  selectedProduct.value = null
  selectedQty.value = 1
}

// XÓA SẢN PHẨM
const openDeleteConfirm = (ct) => {
  productToDelete.value = { ...ct }
  showDeleteModal.value = true
}
const closeDeleteModal = () => {
  showDeleteModal.value = false
  productToDelete.value = null
}
const confirmDelete = async () => {
  if (!productToDelete.value?.id) return toast.error('Không tìm thấy ID!')
  try {
    await axios.delete(`http://localhost:5000/api/hoa-don/chi-tiet/${productToDelete.value.id}`)
    const ctspId = productToDelete.value.chi_tiet_san_pham_id
    if (ctspId) {
      const product = chiTietSanPhamList.value.find((p) => p.id === ctspId)
      if (product) {
        const newStock = product.so_luong + productToDelete.value.so_luong
        updatePreviewStock(ctspId, newStock)
      }
    }
    await fetchAll()
    toast.success('Đã xóa sản phẩm! Tồn kho đã hoàn lại!')
    closeDeleteModal()
  } catch (err) {
    toast.error(err.response?.data?.error || 'Lỗi xóa!')
  }
}

// IN PDF
const openPreview = async () => {
  showPreview.value = true
  await nextTick()
  setTimeout(() => {
    if (previewBody.value) previewBody.value.scrollTop = 0
  }, 300)
}
const closePreview = () => (showPreview.value = false)
const printFromPreview = async () => {
  toast.info('Đang tạo PDF...')
  const element = previewBody.value.querySelector('.invoice-a4')
  if (!element) return toast.error('Lỗi render!')
  const opt = {
    margin: [8, 8, 8, 8],
    filename: `HD_${hoaDon.value.ma_hoa_don}.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true, allowTaint: true, backgroundColor: '#fff' },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
  }
  try {
    await html2pdf().set(opt).from(element).save()
    toast.success('PDF đã tải!')
    closePreview()
  } catch (err) {
    toast.error('Lỗi tạo PDF!')
  }
}

// KHÁC
const goBack = () => router.push({ name: 'Quản Lý Hóa Đơn' })
const editInvoice = () =>
  router.push({ name: 'Chỉnh Sửa Hóa Đơn', params: { id: hoaDon.value.id } })
const formatDateTime = (d) => (!d ? 'N/A' : new Date(d).toLocaleString('vi-VN'))
const formatCurrency = (v) =>
  v == null ? '0 ₫' : Number(v).toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })

// MOUNT
onMounted(async () => {
  if (route.params.id) {
    await fetchAll()
    await fetchChiTietSanPham()
  }
})
</script>

<style scoped>
.chi-tiet-hoa-don-page {
  min-height: 100vh;
  background: linear-gradient(to bottom, #f9fafb, #ffffff);
}
.card {
  transition: all 0.2s;
}
.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}
.info-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.75rem;
  font-size: 0.9rem;
}
.info-label {
  color: #6b7280;
  font-weight: 500;
}
.info-value {
  color: #1f2937;
  text-align: right;
}
.timeline-container {
  overflow-x: auto;
  padding: 1rem 0;
}
.timeline {
  display: flex;
  min-width: 700px;
  position: relative;
  align-items: center;
  justify-content: space-between;
  padding: 0 10px;
}
.timeline::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 5%;
  right: 5%;
  height: 4px;
  background: #e5e7eb;
  transform: translateY(-50%);
  z-index: 0;
}
.timeline-item {
  flex: 1;
  text-align: center;
  position: relative;
  z-index: 1;
}
.timeline-dot {
  width: 48px;
  height: 48px;
  margin: 0 auto 12px;
  border-radius: 50%;
  background: #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #9ca3af;
  font-size: 1.25rem;
  border: 3px solid #e5e7eb;
  transition: all 0.3s;
}
.timeline-item.active .timeline-dot,
.timeline-item.completed .timeline-dot {
  background: #10b981;
  color: white;
  border-color: #10b981;
  transform: scale(1.15);
}
.timeline-item.active .timeline-dot {
  animation: pulse 1.5s infinite;
}
@keyframes pulse {
  0%,
  100% {
    box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4);
  }
  70% {
    box-shadow: 0 0 0 12px rgba(16, 185, 129, 0);
  }
}
.invoice-preview-modal,
.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1050;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}
.modal-content {
  background: white;
  border-radius: 12px;
  max-width: 900px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
  overflow: hidden;
}
.modal-header {
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #eee;
  background: #f8f9fa;
}
.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  background: #fff;
}
.modal-footer {
  padding: 1rem 1.5rem;
  border-top: 1px solid #eee;
  background: #f8f9fa;
}
.sticky-top {
  position: sticky;
  top: 0;
  z-index: 1;
}
</style>
