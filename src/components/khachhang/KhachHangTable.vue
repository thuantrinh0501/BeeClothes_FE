<template>
  <div class="card border-0 shadow-sm">
    <div class="card-body p-0">
      <div class="table-responsive">
        <table class="table table-hover table-border mb-0">
          <thead class="bg-warning text-dark">
            <tr class="text-center">
              <th style="width: 50px">#</th>
              <th style="width: 120px">Mã KH</th>
              <th style="width: 150px">Tên khách hàng</th>
              <th style="width: 120px">SĐT</th>
              <th style="width: 180px">Email</th>
              <th style="width: 100px">Giới tính</th>
              <th style="width: 200px">Địa chỉ</th>
              <th style="width: 110px">Loại KH</th>
              <th style="width: 120px">Trạng thái</th>
              <th style="width: 180px">Hành động</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(kh, i) in khachHangList" :key="kh.id">
              <td class="text-center fw-bold">{{ i + 1 }}</td>
              <td>
                <span class="badge bg-secondary">{{ kh.ma_khach_hang || 'N/A' }}</span>
              </td>
              <td class="fw-bold">{{ kh.ten_khach_hang || 'Không có tên' }}</td>
              <td>{{ kh.so_dien_thoai || '—' }}</td>
              <td>
                <small class="text-muted">{{ kh.email || '—' }}</small>
              </td>
              <td class="text-center">
                <span
                  class="badge"
                  :class="kh.gioi_tinh === 'Nam' ? 'bg-warning text-dark' : 'bg-secondary'"
                >
                  {{ kh.gioi_tinh || '—' }}
                </span>
              </td>
              <td class="small text-muted">
                {{ formatAddress(kh.dia_chi_khach_hang) }}
              </td>
              <td class="text-center">
                <span class="badge" :class="isKhachLe(kh) ? 'bg-info text-dark' : 'bg-success'">
                  {{ isKhachLe(kh) ? 'Khách lẻ' : 'Tài khoản' }}
                </span>
              </td>
              <td class="text-center">
                <span class="badge" :class="kh.trang_thai ? 'bg-success' : 'bg-secondary'">
                  {{ kh.trang_thai ? 'Hoạt động' : 'Khóa' }}
                </span>
              </td>
              <td class="text-center">
                <div class="btn-group" role="group">
                  <router-link :to="`/khach-hang/sua/${kh.id}`" class="btn btn-warning btn-sm">
                    <i class="fas fa-edit"></i>
                  </router-link>
                  <button
                    @click="$emit('toggle', kh)"
                    class="btn btn-sm"
                    :class="kh.trang_thai ? 'btn-secondary' : 'btn-success'"
                  >
                    <i :class="kh.trang_thai ? 'fas fa-lock' : 'fas fa-lock-open'"></i>
                  </button>
                  <button @click="$emit('delete', kh)" class="btn btn-danger btn-sm">
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Empty state -->
      <div v-if="!khachHangList || khachHangList.length === 0" class="text-center py-5 text-muted">
        <i class="fas fa-inbox fa-3x mb-3 opacity-50"></i>
        <h5>Không có dữ liệu khách hàng</h5>
        <p class="mb-0">Hãy thêm khách hàng mới để bắt đầu</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface DiaChi {
  id?: number
  dia_chi_cu_the?: string
  diaChiCuThe?: string
  xa_phuong?: string
  xaPhuong?: string
  quan_huyen?: string
  quanHuyen?: string
  tinh_thanh_pho?: string
  tinhThanhPho?: string
  trang_thai?: boolean
  trangThai?: boolean
}

interface KhachHang {
  id: number
  ma_khach_hang?: string
  ten_khach_hang?: string
  so_dien_thoai?: string
  email?: string
  gioi_tinh?: string
  ten_tai_khoan?: string
  dia_chi_khach_hang?: DiaChi[]
  trang_thai?: boolean
}

const props = defineProps<{
  khachHangList: KhachHang[]
}>()

defineEmits<{
  (e: 'toggle', khachHang: KhachHang): void
  (e: 'delete', khachHang: KhachHang): void
}>()

// ✅ FIX: Hàm format địa chỉ hỗ trợ cả snake_case và camelCase
const formatAddress = (addresses: DiaChi[] | undefined): string => {
  if (!addresses || !Array.isArray(addresses) || addresses.length === 0) return '—'

  // Tìm địa chỉ mặc định hoặc lấy địa chỉ đầu tiên
  const addr = addresses.find((a) => a.trang_thai || a.trangThai) || addresses[0]
  if (!addr) return '—'

  // Hỗ trợ cả snake_case và camelCase
  const diaChiCuThe = addr.dia_chi_cu_the || addr.diaChiCuThe
  const xaPhuong = addr.xa_phuong || addr.xaPhuong
  const quanHuyen = addr.quan_huyen || addr.quanHuyen
  const tinhThanhPho = addr.tinh_thanh_pho || addr.tinhThanhPho

  const parts = [diaChiCuThe, xaPhuong, quanHuyen, tinhThanhPho].filter(Boolean)
  return parts.join(', ') || '—'
}

// Kiểm tra có phải khách lẻ không
const isKhachLe = (kh: KhachHang): boolean => {
  return !kh.ten_tai_khoan || kh.ten_tai_khoan.startsWith('khachle_')
}
</script>

<style scoped>
table {
  font-size: 0.92rem;
}

.bg-warning {
  background: #ffc107 !important;
}

.badge {
  font-weight: 600;
  padding: 0.375rem 0.75rem;
  font-size: 0.82rem;
  white-space: nowrap;
}

.btn-group {
  display: inline-flex;
  gap: 0.25rem;
}

.btn-sm {
  padding: 0.375rem 0.75rem;
  font-size: 0.875rem;
  transition: all 0.3s ease;
  border: none;
}

.btn-warning {
  background-color: #ffc107;
  color: #212529;
}

.btn-warning:hover {
  background-color: #ffb300;
  transform: translateY(-1px);
}

.btn-secondary {
  background-color: #6c757d;
  color: #fff;
}

.btn-secondary:hover {
  background-color: #5a6268;
  transform: translateY(-1px);
}

.btn-success {
  background-color: #28a745;
  color: #fff;
}

.btn-success:hover {
  background-color: #218838;
  transform: translateY(-1px);
}

.btn-danger {
  background-color: #dc3545;
  color: #fff;
}

.btn-danger:hover {
  background-color: #c82333;
  transform: translateY(-1px);
}

.table-hover tbody tr {
  transition: background-color 0.2s ease;
}

.table-hover tbody tr:hover {
  background-color: rgba(255, 193, 7, 0.1);
}

.small {
  font-size: 0.85rem;
}

@media (max-width: 768px) {
  .table {
    font-size: 0.8rem;
  }

  .btn-sm {
    padding: 0.25rem 0.5rem;
    font-size: 0.7rem;
  }

  .badge {
    font-size: 0.7rem;
    padding: 0.25rem 0.5rem;
  }
}
</style>
