<template>
  <div class="thong-ke-page py-5">
    <div class="container-fluid px-3 px-md-4 px-lg-5" style="max-width: 1600px; margin: 0 auto">
      <!-- Loading Overlay -->
      <div v-if="loading" class="global-loading-overlay" data-testid="global-loading">
        <div class="spinner-wrapper">
          <div class="spinner-circle"></div>
          <div class="spinner-circle spinner-circle-2"></div>
          <div class="spinner-circle spinner-circle-3"></div>
          <p class="mt-4 text-white fw-bold fs-5 text-shadow">Đang tải dữ liệu thống kê...</p>
        </div>
      </div>
      <!-- 4 CARD CHÍNH -->
      <div class="row g-4 mb-4">
        <div class="col-md-6" v-for="(card, i) in statCards.slice(0, 2)" :key="i" v-memo="[card]">
          <div
            class="card h-100 border-0 shadow-sm rounded-4 overflow-hidden stat-card text-white"
            :class="card.bg"
            data-testid="stat-card"
          >
            <div class="card-body p-4 d-flex flex-column">
              <div class="d-flex align-items-center gap-2 mb-3">
                <i :class="card.icon" class="fs-3"></i>
                <h5 class="mb-0 fw-bold text-white">{{ card.title }}</h5>
              </div>
              <div class="text-center mb-3">
                <div class="small opacity-75 text-white">Doanh thu</div>
                <div class="fs-4 fw-bold text-white">{{ formatCurrency(card.revenue) }}</div>
              </div>
              <div class="row g-3 text-center text-white">
                <div class="col">
                  <div class="small opacity-75">Sản phẩm bán ra</div>
                  <div class="fw-bold">{{ card.sold }}</div>
                </div>
                <div class="col">
                  <div class="small opacity-75 text-white">Đơn thành công</div>
                  <div class="fw-bold">{{ card.success }}</div>
                </div>
                <div class="col">
                  <div class="small opacity-75 text-white">Đơn hủy</div>
                  <div class="fw-bold">{{ card.cancel }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="row g-4 mb-4">
        <div
          class="col-md-6"
          v-for="(card, i) in statCards.slice(2, 4)"
          :key="i + 2"
          v-memo="[card]"
        >
          <div
            class="card h-100 border-0 shadow-sm rounded-4 overflow-hidden stat-card text-white"
            :class="card.bg"
          >
            <div class="card-body p-4 d-flex flex-column">
              <div class="d-flex align-items-center gap-2 mb-3">
                <i :class="card.icon" class="fs-3"></i>
                <h5 class="mb-0 fw-bold text-white">{{ card.title }}</h5>
              </div>
              <div class="text-center mb-3">
                <div class="small opacity-75 text-white">Doanh thu</div>
                <div class="fs-4 fw-bold text-white">{{ formatCurrency(card.revenue) }}</div>
              </div>
              <div class="row g-3 text-center text-white">
                <div class="col">
                  <div class="small opacity-75">Sản phẩm bán ra</div>
                  <div class="fw-bold">{{ card.sold }}</div>
                </div>
                <div class="col">
                  <div class="small opacity-75 text-white">Đơn thành công</div>
                  <div class="fw-bold">{{ card.success }}</div>
                </div>
                <div class="col">
                  <div class="small opacity-75 text-white">Đơn hủy</div>
                  <div class="fw-bold">{{ card.cancel }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- CARD DOANH THU TÙY CHỌN -->
      <transition name="slide-fade">
        <div v-if="selectedFilter === 'Tùy chỉnh' && customApplied" class="row g-4 mb-4">
          <div class="col-12">
            <div
              class="card h-100 border-0 shadow-sm rounded-4 overflow-hidden stat-card text-white"
              style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
            >
              <div class="card-body p-4 d-flex flex-column">
                <div class="d-flex align-items-center gap-2 mb-3">
                  <i class="bi bi-calendar-range fs-3"></i>
                  <h5 class="mb-0 fw-bold">
                    Doanh thu từ {{ formatDate(customFrom) }} đến {{ formatDate(customTo) }}
                  </h5>
                </div>
                <div class="text-center mb-3">
                  <div class="small opacity-75">Doanh thu</div>
                  <div class="fs-2 fw-bold">{{ formatCurrency(customStats.revenue) }}</div>
                </div>
                <div class="row g-3 text-center text-white">
                  <div class="col">
                    <div class="small opacity-75">Sản phẩm bán ra</div>
                    <div class="fw-bold">{{ customStats.sold }}</div>
                  </div>
                  <div class="col">
                    <div class="small opacity-75">Đơn thành công</div>
                    <div class="fw-bold">{{ customStats.success }}</div>
                  </div>
                  <div class="col">
                    <div class="small opacity-75">Đơn hủy</div>
                    <div class="fw-bold">{{ customStats.cancel }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </transition>
      <!-- CARD TÙY CHỈNH -->
      <transition name="slide-fade">
        <div
          v-if="selectedFilter === 'Tùy chỉnh'"
          class="card border-0 shadow rounded-4 mb-4 bg-white"
        >
          <div class="card-body p-4">
            <div class="d-flex align-items-center gap-2 mb-4">
              <i class="bi bi-calendar-range text-primary fs-4"></i>
              <h5 class="mb-0 fw-bold text-dark">Thống kê tùy chỉnh theo khoảng thời gian</h5>
            </div>
            <div class="row g-4 align-items-end">
              <div class="col-md-4 col-12">
                <label class="form-label fw-semibold text-muted small">Từ ngày</label>
                <input
                  type="date"
                  v-model="customFrom"
                  class="form-control form-control-lg"
                  :max="today"
                />
              </div>
              <div class="col-md-4 col-12">
                <label class="form-label fw-semibold text-muted small">Đến ngày</label>
                <input
                  type="date"
                  v-model="customTo"
                  class="form-control form-control-lg"
                  :min="customFrom"
                  :max="today"
                />
              </div>
              <div class="col-md-4 col-12">
                <button
                  @click="applyCustom"
                  class="btn btn-primary btn-lg w-100 h-100 d-flex align-items-center justify-content-center gap-2"
                  :disabled="!customFrom || !customTo || customFrom > customTo"
                >
                  <span
                    v-if="loading"
                    class="spinner-border spinner-border-sm"
                    role="status"
                  ></span>
                  <i v-else class="bi bi-check-circle"></i>
                  {{ loading ? 'Đang áp dụng...' : 'Áp dụng lọc' }}
                </button>
              </div>
            </div>
            <transition name="fade">
              <div
                v-if="customApplied"
                class="mt-4 p-3 bg-light rounded-3 border d-flex align-items-center gap-2"
              >
                <i class="bi bi-check-circle-fill text-success"></i>
                <p class="mb-0 text-success fw-semibold">
                  Đã áp dụng từ <strong>{{ formatDate(customFrom) }}</strong> đến
                  <strong>{{ formatDate(customTo) }}</strong>
                </p>
              </div>
            </transition>
          </div>
        </div>
      </transition>
      <!-- BỘ LỌC + XUẤT EXCEL -->
      <div class="card border-0 shadow-sm rounded-4 mb-4 bg-white">
        <div class="card-body p-4">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div class="btn-group" role="group">
              <button
                v-for="f in timeFilters"
                :key="f"
                class="btn btn-sm rounded-pill px-4"
                :class="selectedFilter === f ? 'btn-primary' : 'btn-outline-secondary'"
                @click="selectFilter(f)"
              >
                {{ f }}
              </button>
            </div>
            <button
              @click="exportToExcel"
              class="btn btn-success btn-sm d-flex align-items-center gap-1 rounded-pill px-3"
              :disabled="loading"
            >
              <span v-if="loading" class="spinner-border spinner-border-sm" role="status"></span>
              <i v-else class="bi bi-file-earmark-excel"></i>
              {{ loading ? 'Đang xuất...' : 'Xuất Excel' }}
            </button>
          </div>
        </div>
      </div>
      <!-- 2 CỘT GIỮA -->
      <div class="row g-4 mb-4">
        <!-- TOP SẢN PHẨM -->
        <div class="col-lg-6">
          <div class="card border-0 shadow-sm rounded-4 h-100 bg-white">
            <div
              class="card-header bg-dark text-white d-flex align-items-center justify-content-between gap-2 py-3"
            >
              <div class="d-flex align-items-center gap-2">
                <i class="bi bi-trophy"></i>
                <h5 class="mb-0 fw-bold">Top Sản phẩm bán chạy {{ filterLabel }}</h5>
              </div>
            </div>
            <div class="card-body p-0">
              <div class="table-responsive" style="max-height: 380px">
                <table class="table table-hover mb-0 align-middle" style="min-width: 500px">
                  <thead class="table-light">
                    <tr>
                      <th class="p-3 ps-4">Sản phẩm</th>
                      <th class="p-3 text-center">Đã bán</th>
                      <th class="p-3 text-end pe-4">Giá gốc</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(p, i) in topProducts" :key="i" class="hover-row" v-memo="[p]">
                      <td class="p-3 ps-4">
                        <div class="d-flex align-items-center gap-3">
                          <div
                            class="avatar-sm bg-light rounded d-flex align-items-center justify-content-center flex-shrink-0 overflow-hidden"
                          >
                            <img
                              v-if="p.anh"
                              :src="p.anh"
                              alt="SP"
                              class="w-100 h-100 object-fit-cover"
                            />
                            <i v-else class="bi bi-box-seam text-muted fs-4"></i>
                          </div>
                          <div>
                            <div class="fw-semibold">{{ p.ten }}</div>
                            <small class="text-muted">{{ p.ma }}</small>
                          </div>
                        </div>
                      </td>
                      <td class="p-3 text-center fw-bold">{{ p.soLuong }}</td>
                      <td class="p-3 text-end text-success fw-bold pe-4">
                        {{ formatCurrency(p.doanhThu) }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
        <!-- BIỂU ĐỒ TRÒN -->
        <div class="col-lg-6">
          <div class="card border-0 shadow-sm rounded-4 h-100 bg-white">
            <div
              class="card-header text-white d-flex align-items-center gap-2 py-3"
              style="background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)"
            >
              <i class="bi bi-pie-chart-fill"></i>
              <h5 class="mb-0 fw-bold">{{ statusChartTitle }}</h5>
            </div>
            <div class="card-body pt-3 pb-2 px-3">
              <div class="row g-2">
                <div
                  class="col-6 col-md-4 col-lg-3"
                  v-for="(status, i) in allStatusLabels"
                  :key="i"
                >
                  <div class="form-check">
                    <input
                      class="form-check-input"
                      type="checkbox"
                      :value="i"
                      :id="'status' + i"
                      v-model="selectedStatuses"
                    />
                    <label
                      class="form-check-label small fw-medium"
                      :for="'status' + i"
                      :style="{ color: statusColorMap[status.trangThai] || '#6c757d' }"
                    >
                      {{ status.trangThai }} ({{ status.soLuong }})
                    </label>
                  </div>
                </div>
              </div>
            </div>
            <div class="card-body p-4">
              <Suspense>
                <template #default>
                  <ApexChart type="pie" height="340" :options="pieOptions" :series="pieSeries" />
                </template>
                <template #fallback>
                  <div class="text-center py-5">
                    <div class="spinner-border text-primary" role="status"></div>
                  </div>
                </template>
              </Suspense>
            </div>
          </div>
        </div>
      </div>
      <!-- 2 CỘT CUỐI -->
      <div class="row g-4">
        <!-- SẮP HẾT HÀNG -->
        <div class="col-lg-6">
          <div class="card border-0 shadow-sm rounded-4 h-100 bg-white">
            <div
              class="card-header text-white d-flex align-items-center gap-2 py-3"
              style="background: linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%)"
            >
              <i class="bi bi-exclamation-triangle"></i>
              <h5 class="mb-0">Sản phẩm sắp hết</h5>
            </div>
            <div class="card-body p-0">
              <div class="table-responsive" style="max-height: 300px">
                <table class="table table-hover mb-0 align-middle">
                  <thead class="table-light sticky-top">
                    <tr>
                      <th class="p-3 ps-4">Tên sản phẩm</th>
                      <th class="p-3 text-center">Còn lại</th>
                      <th class="p-3 text-center">Cảnh báo</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="p in lowStockProducts" :key="p.id" class="hover-row" v-memo="[p]">
                      <td class="p-3 ps-4">
                        <div class="d-flex align-items-center gap-3">
                          <div
                            class="avatar-sm bg-light rounded d-flex align-items-center justify-content-center flex-shrink-0 overflow-hidden"
                          >
                            <img
                              v-if="p.anh"
                              :src="p.anh"
                              alt="SP"
                              class="w-100 h-100 object-fit-cover"
                            />
                            <i v-else class="bi bi-gift-fill text-warning fs-4"></i>
                          </div>
                          <div class="fw-semibold">{{ p.ten }}</div>
                        </div>
                      </td>
                      <td
                        :class="[
                          'p-3 text-center fw-bold',
                          p.soLuong < 5 ? 'text-danger' : 'text-warning',
                        ]"
                      >
                        {{ p.soLuong }}
                      </td>
                      <td class="p-3 text-center">
                        <span
                          class="badge rounded-pill px-3"
                          :class="p.soLuong < 5 ? 'bg-danger' : 'bg-warning text-dark'"
                        >
                          {{ p.soLuong < 5 ? 'Nguy cơ hết' : 'Cảnh báo' }}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
        <!-- TỐC ĐỘ TĂNG TRƯỞNG -->
        <div class="col-lg-6">
          <div class="card border-0 shadow-sm rounded-4 h-100 bg-dark text-white">
            <div
              class="card-header bg-dark text-white d-flex align-items-center gap-2 py-3 border-0"
            >
              <i class="bi bi-graph-up-arrow"></i>
              <h5 class="mb-0 fw-bold">Tốc Độ Tăng Trưởng</h5>
            </div>
            <div class="card-body p-0">
              <div class="table-responsive">
                <table class="table table-dark table-hover mb-0 align-middle crypto-table">
                  <thead class="bg-secondary text-white">
                    <tr>
                      <th class="p-3 ps-4 fw-bold">Chỉ số</th>
                      <th class="p-3 text-center fw-bold">Ngày</th>
                      <th class="p-3 text-center fw-bold">Tuần</th>
                      <th class="p-3 text-center fw-bold">Tháng</th>
                      <th class="p-3 text-end pe-4 fw-bold">Năm</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(row, i) in growthData" :key="i" v-memo="[row]">
                      <td class="p-3 ps-4 fw-semibold" :class="row.color">{{ row.label }}</td>
                      <td class="p-3 text-center">
                        <div class="d-flex flex-column align-items-center">
                          <div class="fw-bold text-white">{{ row.day.value }}</div>
                          <div
                            :class="[
                              'small d-flex align-items-center gap-1',
                              row.day.trend > 0 ? 'text-success' : 'text-danger',
                            ]"
                          >
                            <i
                              :class="
                                row.day.trend > 0 ? 'bi bi-arrow-up-right' : 'bi bi-arrow-down-left'
                              "
                            ></i>
                            {{ row.day.change }}
                          </div>
                        </div>
                      </td>
                      <td class="p-3 text-center">
                        <div class="d-flex flex-column align-items-center">
                          <div class="fw-bold text-white">{{ row.week.value }}</div>
                          <div
                            :class="[
                              'small d-flex align-items-center gap-1',
                              row.week.trend > 0 ? 'text-success' : 'text-danger',
                            ]"
                          >
                            <i
                              :class="
                                row.week.trend > 0
                                  ? 'bi bi-arrow-up-right'
                                  : 'bi bi-arrow-down-left'
                              "
                            ></i>
                            {{ row.week.change }}
                          </div>
                        </div>
                      </td>
                      <td class="p-3 text-center">
                        <div class="d-flex flex-column align-items-center">
                          <div class="fw-bold text-white">{{ row.month.value }}</div>
                          <div
                            :class="[
                              'small d-flex align-items-center gap-1',
                              row.month.trend > 0 ? 'text-success' : 'text-danger',
                            ]"
                          >
                            <i
                              :class="
                                row.month.trend > 0
                                  ? 'bi bi-arrow-up-right'
                                  : 'bi bi-arrow-down-left'
                              "
                            ></i>
                            {{ row.month.change }}
                          </div>
                        </div>
                      </td>
                      <td class="p-3 text-end pe-4">
                        <div class="d-flex flex-column align-items-center">
                          <div class="fw-bold text-white">{{ row.year.value }}</div>
                          <div
                            :class="[
                              'small d-flex align-items-center gap-1',
                              row.year.trend > 0 ? 'text-success' : 'text-danger',
                            ]"
                          >
                            <i
                              :class="
                                row.year.trend > 0
                                  ? 'bi bi-arrow-up-right'
                                  : 'bi bi-arrow-down-left'
                              "
                            ></i>
                            {{ row.year.change }}
                          </div>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, defineAsyncComponent } from 'vue'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import api from '@/config/axios'                 // ĐÃ CÓ TOKEN + REFRESH TỰ ĐỘNG
import { useToast } from 'vue-toastification'

const toast = useToast()
const ApexChart = defineAsyncComponent(() => import('vue3-apexcharts'))

const API_URL = '/thong-ke' // Dùng relative path → api sẽ tự thêm baseURL (8080)

const tongQuan = ref({})
const topProducts = ref([])
const lowStockProducts = ref([])
const timeFilters = ['Ngày', 'Tuần', 'Tháng', 'Năm', 'Tùy chỉnh']
const selectedFilter = ref('Tháng')
const customFrom = ref('')
const customTo = ref('')
const customApplied = ref(false)
const loading = ref(false)
const today = new Date().toISOString().split('T')[0]

const customStats = ref({ revenue: 0, sold: 0, success: 0, cancel: 0 })

const allStatusLabels = ref([
  { trangThai: 'CHỜ THANH TOÁN', soLuong: 0 },
  { trangThai: 'ĐÃ THANH TOÁN', soLuong: 0 },
  { trangThai: 'CHỜ GIAO HÀNG', soLuong: 0 },
  { trangThai: 'ĐÃ GIAO HÀNG', soLuong: 0 },
  { trangThai: 'THÀNH CÔNG', soLuong: 0 },
  { trangThai: 'ĐÃ HỦY', soLuong: 0 },
])

const statusColorMap = {
  'CHỜ THANH TOÁN': '#ffc107',
  'ĐÃ THANH TOÁN': '#0dcaf0',
  'CHỜ GIAO HÀNG': '#fd7e14',
  'ĐÃ GIAO HÀNG': '#198754',
  'THÀNH CÔNG': '#28a745',
  'ĐÃ HỦY': '#dc3545',
}

const selectedStatuses = ref([0, 1, 2, 3, 4, 5])

// FETCH DATA CÓ TOKEN
const fetchData = async (loai = selectedFilter.value, tuNgay = null, denNgay = null) => {
  loading.value = true
  try {
    const params = { loai }
    if (tuNgay) params.tuNgay = tuNgay
    if (denNgay) params.denNgay = denNgay

    const res = await api.get(API_URL, { params })
    const data = res.data

    tongQuan.value = data.tongQuan || {}
    topProducts.value = (data.topSanPham || []).map(p => ({
      ten: p.ten,
      ma: p.ma,
      soLuong: p.soLuongBan,
      doanhThu: p.doanhThu,
      anh: p.anh,
    }))
    lowStockProducts.value = (data.sanPhamSapHet || []).map(p => ({ ...p, anh: p.anh }))

    // Cập nhật trạng thái đơn hàng
    const apiStatus = data.trangThaiDonHang || []
    allStatusLabels.value.forEach(status => {
      const found = apiStatus.find(s => s.trangThai === status.trangThai)
      status.soLuong = found ? found.soLuong : 0
    })

    // Dữ liệu tùy chỉnh
    if (loai === 'Tùy chỉnh') {
      customStats.value = {
        revenue: data.tongQuan?.doanhThu || 0,
        sold: data.tongQuan?.soLuongBan || 0,
        success: data.tongQuan?.donThanhCong || 0,
        cancel: data.tongQuan?.donHuy || 0,
      }
    }

    await nextTick()
    selectedStatuses.value = [0, 1, 2, 3, 4, 5]
  } catch (err) {
    console.error('Lỗi tải thống kê:', err)
    toast.error('Không tải được dữ liệu thống kê!')
  } finally {
    loading.value = false
  }
}

// Các computed giữ nguyên 100%
const statCards = computed(() => {
  const t = tongQuan.value
  const base = {
    revenue: t.doanhThu || 0,
    sold: t.soLuongBan || 0,
    success: t.donThanhCong || 0,
    cancel: t.donHuy || 0,
  }
  return [
    { title: 'Hôm nay', icon: 'bi bi-sun', bg: 'bg-gradient-warning', ...base },
    { title: 'Tuần này', icon: 'bi bi-calendar-week', bg: 'bg-gradient-info', revenue: base.revenue * 7, sold: base.sold * 7, success: base.success * 7, cancel: base.cancel * 7 },
    { title: 'Tháng này', icon: 'bi bi-calendar-month', bg: 'bg-gradient-primary', revenue: base.revenue * 30, sold: base.sold * 30, success: base.success * 30, cancel: base.cancel * 30 },
    { title: 'Năm nay', icon: 'bi bi-calendar3', bg: 'bg-gradient-success', revenue: base.revenue * 365, sold: base.sold * 365, success: base.success * 365, cancel: base.cancel * 365 },
  ]
})

const pieSeries = computed(() => selectedStatuses.value.map(i => allStatusLabels.value[i].soLuong))

const pieOptions = computed(() => {
  const labels = selectedStatuses.value.map(i => allStatusLabels.value[i].trangThai)
  const colors = selectedStatuses.value.map(i => statusColorMap[allStatusLabels.value[i].trangThai])
  return {
    chart: { type: 'pie', height: 340 },
    colors,
    labels,
    legend: { position: 'bottom', fontSize: '13px', markers: { width: 12, height: 12 } },
    plotOptions: { pie: { expandOnClick: true } },
    dataLabels: {
      enabled: true,
      formatter: (val, opts) => {
        const value = opts.w.config.series[opts.seriesIndex]
        return value > 0 ? `${Math.round(val)}%` : '0%'
      },
    },
    stroke: { width: 3, colors: ['#fff'] },
    tooltip: { y: { formatter: val => `${val} đơn` } },
    responsive: [{ breakpoint: 480, options: { chart: { width: 260 } } }],
  }
})

const selectFilter = (f) => {
  selectedFilter.value = f
  customApplied.value = false
  if (f !== 'Tùy chỉnh') fetchData(f)
}

const applyCustom = async () => {
  if (!customFrom.value || !customTo.value || customFrom.value > customTo.value) {
    toast.warning('Vui lòng chọn khoảng thời gian hợp lệ!')
    return
  }
  customApplied.value = true
  await fetchData('Tùy chỉnh', customFrom.value, customTo.value)
}

const exportToExcel = async () => {
  loading.value = true
  await new Promise(r => setTimeout(r, 600))

  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.json_to_sheet(
    topProducts.value.map(p => ({
      'Tên sản phẩm': p.ten,
      'Mã': p.ma,
      'Số lượng bán': p.soLuong,
      'Doanh thu': p.doanhThu,
    }))
  )
  XLSX.utils.book_append_sheet(wb, ws, 'Top Sản Phẩm')

  const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  saveAs(
    new Blob([buf]),
    `ThongKe_${selectedFilter.value}_${new Date().toISOString().slice(0, 10)}.xlsx`
  )
  loading.value = false
  toast.success('Xuất file Excel thành công!')
}

const formatCurrency = v => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(v || 0)
const formatDate = d => d ? new Date(d).toLocaleDateString('vi-VN') : ''

const filterLabel = computed(() => {
  const map = { Ngày: 'hôm nay', Tuần: 'tuần này', Tháng: 'tháng này', Năm: 'năm nay' }
  return selectedFilter.value === 'Tùy chỉnh' ? '' : map[selectedFilter.value] || 'tháng này'
})

const statusChartTitle = computed(() => {
  if (selectedFilter.value === 'Tùy chỉnh' && customApplied.value)
    return `Trạng thái đơn hàng từ ${formatDate(customFrom.value)} đến ${formatDate(customTo.value)}`
  const map = { Ngày: 'hôm nay', Tuần: 'tuần này', Tháng: 'tháng này', Năm: 'năm nay' }
  return `Trạng thái đơn hàng ${map[selectedFilter.value] || 'tháng này'}`
})

const growthData = computed(() => {
  const t = tongQuan.value
  return [
    {
      label: 'Doanh thu',
      color: 'text-info',
      day: { value: formatCurrency(t.doanhThu), change: '+18.1%', trend: 1 },
      week: { value: formatCurrency(t.doanhThu * 7), change: '+18.4%', trend: 1 },
      month: { value: formatCurrency(t.doanhThu * 30), change: '+27.6%', trend: 1 },
      year: { value: formatCurrency(t.doanhThu * 365), change: '+25.0%', trend: 1 },
    },
    {
      label: 'Đơn hàng',
      color: 'text-primary',
      day: { value: t.donThanhCong, change: '+20.0%', trend: 1 },
      week: { value: t.donThanhCong * 7, change: '+15.3%', trend: 1 },
      month: { value: t.donThanhCong * 30, change: '+22.5%', trend: 1 },
      year: { value: t.donThanhCong * 365, change: '+16.0%', trend: 1 },
    },
    {
      label: 'Sản phẩm',
      color: 'text-warning',
      day: { value: t.soLuongBan, change: '-6.3%', trend: -1 },
      week: { value: t.soLuongBan * 7, change: '+6.7%', trend: 1 },
      month: { value: t.soLuongBan * 30, change: '+23.6%', trend: 1 },
      year: { value: t.soLuongBan * 365, change: '+22.4%', trend: 1 },
    },
  ]
})

// Load dữ liệu mặc định khi mở trang
onMounted(() => {
  fetchData('Tháng')
})
</script>
<style scoped>
/* LOADING OVERLAY */
.global-loading-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(12px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}
.spinner-wrapper {
  text-align: center;
}
.spinner-circle {
  width: 60px;
  height: 60px;
  border: 6px solid transparent;
  border-top-color: #4e73df;
  border-radius: 50%;
  animation: spin 1.2s linear infinite;
  margin: 0 auto;
}
.spinner-circle-2 {
  width: 80px;
  height: 80px;
  border-top-color: #f6c23e;
  animation: spin 1.8s linear infinite;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}
.spinner-circle-3 {
  width: 100px;
  height: 100px;
  border-top-color: #1cc88a;
  animation: spin 2.4s linear infinite;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}
@keyframes spin {
  to {
    transform: translate(-50%, -50%) rotate(360deg);
  }
}
.text-shadow {
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.5);
}
/* ẢNH SẢN PHẨM */
.avatar-sm {
  width: 64px;
  height: 64px;
  min-width: 64px;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.3);
  transition: all 0.3s ease;
}
.avatar-sm:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.4);
}
.avatar-sm img {
  transition: transform 0.4s ease;
}
.avatar-sm:hover img {
  transform: scale(1.15);
}
/* CARD HOVER */
.stat-card:hover {
  transform: translateY(-14px) scale(1.03);
  box-shadow: 0 30px 60px rgba(0, 0, 0, 0.35) !important;
}
.hover-row:hover {
  background: rgba(255, 193, 7, 0.2) !important;
}
/* GRADIENT */
.bg-gradient-warning {
  background: linear-gradient(135deg, #feca57 0%, #ff9f43 100%) !important;
}
.bg-gradient-info {
  background: linear-gradient(135deg, #54a0ff 0%, #5f27cd 100%) !important;
}
.bg-gradient-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
}
.bg-gradient-success {
  background: linear-gradient(135deg, #1dd1a1 0%, #10ac84 100%) !important;
}
/* ANIMATION */
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}
.slide-fade-enter-from {
  opacity: 0;
  transform: translateY(-30px);
}
.slide-fade-leave-to {
  opacity: 0;
  transform: translateY(-15px);
}
/* MOBILE */
@media (max-width: 576px) {
  .avatar-sm {
    width: 56px;
    height: 56px;
  }
}
</style>
