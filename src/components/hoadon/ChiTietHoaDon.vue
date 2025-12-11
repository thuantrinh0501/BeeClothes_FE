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

              <!-- NÚT ĐỔI TRẠNG THÁI - CHỈ HIỆN KHI CÒN BƯỚC TIẾP THEO -->
              <div class="d-flex justify-content-end mb-3">
                <button
                  v-if="getActionBtnLabel()"
                  class="btn"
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

                  <!-- 1. Đã thanh toán / Đã nhận tại quầy -->
                  <div
                    class="timeline-item"
                    :class="{ active: currentStep >= 1, completed: currentStep > 1 }"
                  >
                    <div class="timeline-dot">
                      <i
                        class="bi"
                        :class="
                          isPickupAtStore
                            ? 'bi-check-circle-fill'
                            : currentStep > 1
                              ? 'bi-check-lg'
                              : 'bi-credit-card'
                        "
                      ></i>
                    </div>
                    <div class="timeline-content">
                      <div class="timeline-label">
                        {{ isPickupAtStore ? 'Đã nhận tại quầy' : 'Đã thanh toán' }}
                      </div>
                      <div class="timeline-date">
                        {{
                          hoaDon.ngay_thanh_toan_hoa_don
                            ? formatDateTime(hoaDon.ngay_thanh_toan_hoa_don)
                            : 'Chưa thanh toán'
                        }}
                      </div>
                    </div>
                  </div>

                  <!-- 2. Chờ giao hàng - CHỈ HIỆN KHI CÓ ĐỊA CHỈ GIAO HÀNG -->
                  <div
                    v-show="hasShippingAddress"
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

                  <!-- 3. Đã giao hàng - CHỈ HIỆN KHI CÓ ĐỊA CHỈ GIAO HÀNG -->
                  <div
                    v-show="hasShippingAddress"
                    class="timeline-item"
                    :class="{ active: currentStep >= 3 }"
                  >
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

                  <!-- TRƯỜNG HỢP 1: NHẬN TẠI QUẦY (không có địa chỉ) -->
                  <div v-if="isPickupAtStore" class="text-center py-4">
                    <i class="bi bi-shop text-success" style="font-size: 3rem"></i>
                    <h6 class="mt-3 text-success fw-bold">Đã nhận tại quầy</h6>
                    <small class="text-muted">Khách hàng đã nhận hàng trực tiếp tại cửa hàng</small>
                  </div>

                  <!-- TRƯỜNG HỢP 2: GIAO HÀNG (có địa chỉ hoặc phí ship) -->
                  <div v-else-if="hasShippingAddress">
                    <div class="info-row">
                      <span class="info-label">Địa chỉ:</span>
                      <span class="info-value text-end">
                        {{ hoaDon.dia_chi_cu_the || 'Chưa có' }}<br />
                        <small
                          v-if="hoaDon.xa_phuong || hoaDon.quan_huyen || hoaDon.tinh_thanh_pho"
                        >
                          {{ hoaDon.xa_phuong || ''
                          }}{{ hoaDon.xa_phuong && hoaDon.quan_huyen ? ', ' : ''
                          }}{{ hoaDon.quan_huyen || ''
                          }}{{ hoaDon.quan_huyen && hoaDon.tinh_thanh_pho ? ', ' : ''
                          }}{{ hoaDon.tinh_thanh_pho || '' }}
                        </small>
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

                  <!-- TRƯỜNG HỢP 3: CHƯA XÁC ĐỊNH -->
                  <div v-else class="text-center py-4 text-muted">
                    <i class="bi bi-question-circle" style="font-size: 2rem"></i>
                    <p class="mt-2 mb-0">Chưa có thông tin giao hàng</p>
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
          <!-- Tổng kết thanh toán - FIXED -->
          <div class="card border shadow-sm rounded-3 mb-4">
            <div class="card-body p-4">
              <h5 class="card-title text-md font-semibold text-gray-700 mb-3">
                <i class="bi bi-receipt"></i> Tổng Kết Thanh Toán
              </h5>

              <!-- Tiền hàng (tổng chi tiết) -->
              <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="info-label">Tiền hàng:</span>
                <span class="info-value fw-medium">{{ formatCurrency(subTotal) }}</span>
              </div>

              <!-- Giảm giá - FIXED: Hiển thị đúng số dương -->
              <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="info-label">Giảm giá:</span>
                <span class="info-value text-danger fw-medium">
                  {{ giamGia > 0 ? '-' + formatCurrency(giamGia) : formatCurrency(0) }}
                </span>
              </div>

              <!-- Phí vận chuyển - FIXED -->
              <div class="d-flex justify-content-between align-items-center mb-3">
                <span class="info-label">Phí vận chuyển:</span>
                <span class="info-value fw-medium text-primary">
                  {{ formatCurrency(phiVanChuyen) }}
                </span>
              </div>

              <!-- Đường kẻ phân cách -->
              <hr class="my-3" />

              <!-- Tổng tiền sau giảm -->
              <div class="d-flex justify-content-between align-items-baseline">
                <span class="info-label fw-bold fs-5">Tổng tiền phải trả:</span>
                <div class="text-end">
                  <div class="fw-bold text-emerald-600" style="font-size: 2rem; line-height: 1.2">
                    {{ formatCurrency(tongTienThucTe) }}
                  </div>
                  <small class="text-muted d-block mt-1">
                    Trạng thái:
                    <strong class="text-success" v-if="hoaDon.trang_thai"> Đã thanh toán </strong>
                    <strong class="text-danger" v-else> Chưa thanh toán </strong>
                  </small>
                </div>
              </div>
            </div>
          </div>

          <!-- LỊCH SỬ HÓA ĐƠN (có phân trang) -->
          <div class="card border shadow-sm rounded-3 mb-4">
            <div class="card-body p-4">
              <h5 class="card-title text-md font-semibold text-gray-700 mb-3">
                <i class="bi bi-clock-history"></i> Lịch Sử Hóa Đơn
              </h5>
              <div v-if="lichSuPage.content.length" class="text-sm">
                <div
                  v-for="ls in lichSuDisplayed"
                  :key="ls.id"
                  class="d-flex justify-content-between align-items-center py-2 border-bottom text-dark fw-medium"
                >
                  <div>
                    <div class="fw-semibold text-dark">{{ ls.thao_tac }}</div>
                    <small class="text-muted">{{ formatDateTime(ls.thoi_gian_thuc_hien) }}</small>
                  </div>
                  <div class="text-end small">
                    {{ ls.noi_dung_thao_tac }}
                  </div>
                </div>

                <!-- Phân trang  -->
                <div class="d-flex justify-content-center mt-3">
                  <nav>
                    <ul class="pagination pagination-sm mb-0">
                      <li class="page-item" :class="{ disabled: lichSuPage.number === 0 }">
                        <button
                          class="page-link"
                          @click="prevLichSuPage"
                          :disabled="lichSuPage.number === 0"
                        >
                          Trước
                        </button>
                      </li>
                      <li class="page-item active">
                        <span class="page-link"
                          >{{ lichSuPage.number + 1 }} / {{ lichSuPage.totalPages }}</span
                        >
                      </li>
                      <li
                        class="page-item"
                        :class="{ disabled: lichSuPage.number >= lichSuPage.totalPages - 1 }"
                      >
                        <button
                          class="page-link"
                          @click="nextLichSuPage"
                          :disabled="lichSuPage.number >= lichSuPage.totalPages - 1"
                        >
                          Sau
                        </button>
                      </li>
                    </ul>
                  </nav>
                </div>
              </div>
              <p v-else class="text-muted text-center py-3 m-0">Chưa có lịch sử</p>
            </div>
          </div>

          <!-- LỊCH SỬ THANH TOÁN (đã sửa phân trang + màu đen) -->
          <div class="card border shadow-sm rounded-3 mb-4">
            <div class="card-body p-4">
              <h5 class="card-title text-md font-semibold text-gray-700 mb-3">
                <i class="bi bi-credit-card"></i> Lịch Sử Thanh Toán
              </h5>
              <div v-if="thanhToanPage.content.length" class="text-sm">
                <div
                  v-for="tt in thanhToanDisplayed"
                  :key="tt.id"
                  class="d-flex justify-content-between align-items-center py-2 border-bottom text-dark fw-medium"
                >
                  <div>
                    <div class="fw-semibold text-success">
                      {{ formatCurrency(tt.so_tien_thanh_toan) }}
                    </div>
                    <small class="text-muted">{{ formatDateTime(tt.ngay_thanh_toan) }}</small>
                  </div>
                  <div class="text-end">
                    <div class="badge bg-light text-dark small">{{ tt.ten_phuong_thuc }}</div>
                    <small class="text-muted d-block">{{ tt.ghi_chu || '—' }}</small>
                  </div>
                </div>

                <!-- Phân trang (đã sửa) -->
                <div class="d-flex justify-content-center mt-3">
                  <nav>
                    <ul class="pagination pagination-sm mb-0">
                      <li class="page-item" :class="{ disabled: thanhToanPage.number === 0 }">
                        <button
                          class="page-link"
                          @click="prevThanhToanPage"
                          :disabled="thanhToanPage.number === 0"
                        >
                          Trước
                        </button>
                      </li>
                      <li class="page-item active">
                        <span class="page-link"
                          >{{ thanhToanPage.number + 1 }} / {{ thanhToanPage.totalPages }}</span
                        >
                      </li>
                      <li
                        class="page-item"
                        :class="{ disabled: thanhToanPage.number >= thanhToanPage.totalPages - 1 }"
                      >
                        <button
                          class="page-link"
                          @click="nextThanhToanPage"
                          :disabled="thanhToanPage.number >= thanhToanPage.totalPages - 1"
                        >
                          Sau
                        </button>
                      </li>
                    </ul>
                  </nav>
                </div>
              </div>
              <p v-else class="text-muted text-center py-3 m-0">Chưa có thanh toán</p>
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
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '@/config/axios'
import { useToast } from 'vue-toastification'
import html2pdf from 'html2pdf.js'
import InvoicePDF from '@/components/hoadon/InvoicePDF.vue'

const route = useRoute()
const router = useRouter()
const toast = useToast()

// ==================== STATE ====================
const hoaDon = ref(null)
const hoaDonChiTietList = ref([])
const showPreview = ref(false)
const previewBody = ref(null)
const showAddProductModal = ref(false)
const chiTietSanPhamList = ref([])
const filteredChiTietSP = ref([])
const searchQuery = ref('')
const filterMauSac = ref('')
const filterKichCo = ref('')
const filterGia = ref('')
const mauSacOptions = ref([])
const kichCoOptions = ref([])
const selectedProduct = ref(null)
const selectedQty = ref(1)
const showDeleteModal = ref(false)
const productToDelete = ref(null)
const showConfirmModal = ref(false)
const confirmMessage = ref('')

const lichSuPage = ref({ content: [], number: 0, size: 5, totalPages: 1 })
const thanhToanPage = ref({ content: [], number: 0, size: 5, totalPages: 0, totalElements: 0 })

// ==================== COMPUTED ====================
const hasShippingAddress = computed(() => {
  if (!hoaDon.value) return false
  const phi = hoaDon.value.phi_van_chuyen ?? hoaDon.value.phiVanChuyen ?? 0
  return Number(phi) > 0
})

const isTaiQuayOrder = computed(() => {
  if (!hoaDon.value) return false
  const loai = (hoaDon.value.loai_hoa_don || hoaDon.value.loaiHoaDon || '').toLowerCase()
  return loai.includes('tại quầy') || loai.includes('tai quay')
})

const isPickupAtStore = computed(() => isTaiQuayOrder.value && !hasShippingAddress.value)

const currentStep = computed(() => {
  if (!hoaDon.value) return -1
  const daThanhToan = hoaDon.value.trang_thai === true || hoaDon.value.trang_thai === 1
  if (!daThanhToan) return 0
  if (isPickupAtStore.value) return 1
  if (hasShippingAddress.value) return hoaDon.value.ngay_giao_hang ? 3 : 1
  return 1
})

const subTotal = computed(() => hoaDonChiTietList.value.reduce((sum, item) => sum + (item.tong_tien || 0), 0))
const phiVanChuyen = computed(() => Number(hoaDon.value?.phi_van_chuyen || hoaDon.value?.phiVanChuyen || 0))

const giamGia = computed(() => {
  const tongHang = subTotal.value
  const phiShip = phiVanChuyen.value
  const tongSauGiam = Number(hoaDon.value?.tong_tien_sau_giam || 0)
  const discount = tongHang + phiShip - tongSauGiam
  return discount > 0 ? discount : 0
})

const tongTienThucTe = computed(() => Number(hoaDon.value?.tong_tien_sau_giam || 0))

const lichSuDisplayed = computed(() => {
  const start = lichSuPage.value.number * lichSuPage.value.size
  const end = start + lichSuPage.value.size
  return lichSuPage.value.content.slice(start, end)
})

const thanhToanDisplayed = computed(() => {
  const start = thanhToanPage.value.number * thanhToanPage.value.size
  const end = start + thanhToanPage.value.size
  return thanhToanPage.value.content.slice(start, end)
})

// ==================== HÀM QUAN TRỌNG NHẤT – ĐÃ THÊM ĐỦ 2 HÀM ====================
// 1. LẤY CLASS CHO NÚT HÀNH ĐỘNG
const getActionBtnClass = () => {
  const step = currentStep.value
  if (step === 0) return 'btn btn-success'           // Chờ thanh toán → Xanh lá
  if (step === 1 && hasShippingAddress.value) return 'btn btn-primary'  // Chờ giao → Xanh dương
  if (step === 2) return 'btn btn-info'              // Đang giao → Xanh nhạt
  return 'btn btn-secondary'                         // Mặc định
}

// 2. LẤY NHÃN CHO NÚT
const getActionBtnLabel = () => {
  const step = currentStep.value
  if (step === 0) return 'Xác nhận thanh toán'
  if (step === 1 && hasShippingAddress.value) return 'Xác nhận giao hàng'
  if (step === 2) return 'Xác nhận đã giao'
  return ''
}

// ==================== API CALLS ====================
const fetchAll = async () => {
  await fetchHoaDonDetail(route.params.id)
  await fetchLichSu()
  await fetchLichSuThanhToan()
}

const fetchHoaDonDetail = async (id) => {
  try {
    const res = await api.get(`/hoa-don/chi-tiet/${id}`)
    hoaDon.value = res.data.hoaDon
    hoaDonChiTietList.value = (res.data.hoaDonChiTietList || []).map(item => ({
      ...item,
      duong_dan_anh: item.duong_dan_anh || 'https://placehold.co/50x50'
    }))
  } catch (err) {
    toast.error('Không tải được chi tiết hóa đơn!')
    console.error(err)
  }
}

const fetchLichSu = async () => {
  try {
    const res = await api.get(`/hoa-don/lich-su-hoa-don/hoa-don/${route.params.id}`)
    const data = Array.isArray(res.data) ? res.data : []
    lichSuPage.value.content = data
    lichSuPage.value.totalPages = Math.max(1, Math.ceil(data.length / lichSuPage.value.size))
    lichSuPage.value.number = 0
  } catch (err) {
    console.error(err)
  }
}

const fetchLichSuThanhToan = async () => {
  try {
    const res = await api.get(`/hoa-don/lich-su-thanh-toan/hoa-don/${route.params.id}`, {
      params: { page: thanhToanPage.value.number, size: thanhToanPage.value.size }
    })
    Object.assign(thanhToanPage.value, {
      content: res.data.content || [],
      totalPages: res.data.totalPages || 1,
      totalElements: res.data.totalElements || 0
    })
  } catch (err) {
    console.error('Lỗi lịch sử thanh toán:', err)
  }
}

const fetchChiTietSanPham = async () => {
  try {
    const res = await api.get('/bien-the')
    chiTietSanPhamList.value = res.data.map(item => ({
      ...item,
      duong_dan_anh: item.duong_dan_anh || 'https://placehold.co/50x50'
    }))
    filteredChiTietSP.value = [...chiTietSanPhamList.value]
    mauSacOptions.value = [...new Set(res.data.map(x => x.ten_mau_sac).filter(Boolean))]
    kichCoOptions.value = [...new Set(res.data.map(x => x.ten_kich_co).filter(Boolean))]
  } catch (err) {
    toast.error('Không tải được danh sách sản phẩm!')
  }
}

// ==================== HÀNH ĐỘNG ====================
const openConfirmModal = () => {
  if (!getActionBtnLabel()) return
  confirmMessage.value = getActionBtnLabel()
  showConfirmModal.value = true
}

const confirmAction = async () => {
  const step = currentStep.value
  const id = hoaDon.value.id
  try {
    if (step === 0) {
      await api.post(`/hoa-don/toggle-payment/${id}`)
      toast.success('Đã xác nhận thanh toán!')
    } else if (step === 1 && hasShippingAddress.value) {
      await api.post(`/hoa-don/xac-nhan-giao-hang/${id}?step=2`)
      toast.success('Đã xác nhận giao hàng!')
    }
    await fetchAll()
  } catch (err) {
    toast.error(err.response?.data?.message || 'Lỗi hệ thống')
  } finally {
    showConfirmModal.value = false
  }
}

const confirmAddProduct = async () => {
  try {
    await api.post('/hoa-don/chi-tiet', {
      hoa_don_id: hoaDon.value.id,
      chi_tiet_san_pham_id: selectedProduct.value.id,
      so_luong: selectedQty.value,
      gia_ban: selectedProduct.value.gia_ban
    })
    toast.success('Thêm sản phẩm thành công!')
    await fetchAll()
    closeAddProduct()
  } catch (err) {
    toast.error(err.response?.data?.message || 'Lỗi thêm sản phẩm')
  }
}

const confirmDelete = async () => {
  try {
    await api.delete(`/hoa-don/chi-tiet/${productToDelete.value.id}`)
    toast.success('Xóa sản phẩm thành công!')
    await fetchAll()
    closeDeleteModal()
  } catch (err) {
    toast.error('Lỗi xóa sản phẩm')
  }
}

// ==================== CÁC HÀM NHỎ ====================
const closeConfirmModal = () => showConfirmModal.value = false
const prevLichSuPage = () => { if (lichSuPage.value.number > 0) lichSuPage.value.number-- }
const nextLichSuPage = () => { if (lichSuPage.value.number < lichSuPage.value.totalPages - 1) lichSuPage.value.number++ }
const prevThanhToanPage = async () => { if (thanhToanPage.value.number > 0) { thanhToanPage.value.number--; await fetchLichSuThanhToan() }}
const nextThanhToanPage = async () => { if (thanhToanPage.value.number < thanhToanPage.value.totalPages - 1) { thanhToanPage.value.number++; await fetchLichSuThanhToan() }}

const goBack = () => router.push({ name: 'Quản Lý Hóa Đơn' })
const editInvoice = () => router.push({ name: 'Chỉnh Sửa Hóa Đơn', params: { id: hoaDon.value.id } })
const formatDateTime = (d) => d ? new Date(d).toLocaleString('vi-VN') : 'N/A'
const formatCurrency = (v) => v == null ? '0 ₫' : Number(v).toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })

const applyFilters = () => { /* logic lọc của bạn */ }
const selectProduct = (sp) => { selectedProduct.value = sp; selectedQty.value = 1 }
const increaseQty = () => selectedQty.value++
const decreaseQty = () => selectedQty.value = Math.max(1, selectedQty.value - 1)
const closeAddProduct = () => { showAddProductModal.value = false; selectedProduct.value = null; selectedQty.value = 1 }
const openDeleteConfirm = (ct) => { productToDelete.value = ct; showDeleteModal.value = true }
const closeDeleteModal = () => { showDeleteModal.value = false; productToDelete.value = null }
const addProduct = () => showAddProductModal.value = true
const openPreview = () => showPreview.value = true
const closePreview = () => showPreview.value = false
const printFromPreview = () => {
  if (previewBody.value) {
    html2pdf().from(previewBody.value).set({
      filename: `HoaDon_${hoaDon.value?.ma_hoa_don || 'unknown'}.pdf`
    }).save()
  }
}

// ==================== ON MOUNTED ====================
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
.pagination .page-item.active .page-link {
  background-color: #6c757d !important;
  border-color: #6c757d !important;
  color: #fff !important;
}

.pagination .page-link {
  color: #495057;
}

.pagination .page-link:hover {
  background-color: #e9ecef;
  border-color: #dee2e6;
  color: #212529;
}
</style>
