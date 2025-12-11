<!-- <template>
  <div class="container mt-4">
    <h2 class="mb-4 text-primary">Danh Sách Khách Hàng</h2>

    <!-- Loading spinner -->
    <div v-if="loading" class="text-center my-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Đang tải...</span>
      </div>
    </div>

    <!-- Error message -->
    <div v-if="error" class="alert alert-danger">
      {{ error }}
    </div>

    <!-- Table -->
    <div v-if="!loading && customers.length > 0" class="table-responsive">
      <table class="table table-hover table-bordered align-middle">
        <thead class="table-primary">
          <tr>
            <th>ID</th>
            <th>Mã KH</th>
            <th>Tên KH</th>
            <th>SĐT</th>
            <th>Email</th>
            <th>Giới Tính</th>
            <th>Ngày Sinh</th>
            <th>Tài Khoản</th>
            <th>Trạng Thái</th>
            <th>Ngày Tạo</th>
            <th>Ngày Sửa</th>
            <th>Ghi Chú</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="customer in customers" :key="customer.id">
            <td>{{ customer.id }}</td>
            <td>{{ customer.maKhachHang }}</td>
            <td>
              <strong>{{ customer.tenKhachHang }}</strong>
            </td>
            <td>{{ customer.soDienThoai }}</td>
            <td>{{ customer.email }}</td>
            <td>
              <span class="badge" :class="customer.gioiTinh === 'Nam' ? 'bg-primary' : 'bg-danger'">
                {{ formatGioiTinh(customer.gioiTinh) }}
              </span>
            </td>
            <td>{{ formatDate(customer.ngaySinh) }}</td>
            <td>{{ customer.tenTaiKhoan || '-' }}</td>
            <td>
              <span class="badge" :class="customer.trangThai ? 'bg-success' : 'bg-secondary'">
                {{ customer.trangThai ? 'Hoạt động' : 'Tạm khóa' }}
              </span>
            </td>
            <td>{{ formatDateTime(customer.ngayTao) }}</td>
            <td>{{ formatDateTime(customer.ngaySua) }}</td>
            <td>{{ customer.ghiChu || '-' }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Empty state -->
    <div v-if="!loading && customers.length === 0" class="alert alert-info text-center">
      Không có khách hàng nào.
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import khachHangService from '@/service/phieuGiamGiaService'

export default {
  name: 'ListKhachHang',
  data() {
    return {
      customers: [],
      loading: true,
      error: null,
    }
  },
  methods: {
    async fetchCustomers() {
      try {
        this.loading = true
        const response = await axios.get('/khach-hang') // Thay bằng URL API thực tế
        this.customers = response.data
      } catch (err) {
        this.error = 'Không thể tải danh sách khách hàng. Vui lòng thử lại!'
        console.error(err)
      } finally {
        this.loading = false
      }
    },

    formatDate(dateString) {
      if (!dateString) return '-'
      const date = new Date(dateString)
      return date.toLocaleDateString('vi-VN')
    },

    formatDateTime(dateString) {
      if (!dateString) return '-'
      const date = new Date(dateString)
      return (
        date.toLocaleDateString('vi-VN') +
        ' ' +
        date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
      )
    },

    formatGioiTinh(gioiTinh) {
      if (!gioiTinh) return 'Khác'
      return gioiTinh === 'Nam' ? 'Nam' : 'Nữ'
    },
  },

  created() {
    this.fetchCustomers()
  },
}
</script>

<style scoped>
.table th {
  font-weight: 600;
  text-align: center;
  vertical-align: middle;
}

.table td {
  vertical-align: middle;
}

.badge {
  font-size: 0.85rem;
}
</style> -->
