<template>
  <div class="table-responsive">
    <table class="table table-bordered table-hover align-middle text-center">
      <thead class="table-primary">
      <tr>
        <th>#</th>
        <th>Mã NV</th>
        <th>Tên NV</th>
        <th>CCCD</th>
        <th>Ngày sinh</th>
        <th>Giới tính</th>
        <th>Email</th>
        <th>SĐT</th>
        <th>Tài khoản</th>
        <th>Quyền</th>
        <th>Tỉnh</th>
        <th>Quận</th>
        <th>Xã</th>
        <th>Địa chỉ</th>
        <th>Ảnh</th>
        <th>Ghi chú</th>
        <th>Trạng thái</th>
        <th>Hành động</th>
      </tr>
      </thead>
      <tbody>
      <tr v-for="(nv, index) in nhanvien" :key="nv.id">
        <!-- STT -->
        <td>{{ index + 1 }}</td>

        <!-- Mã NV -->
        <td>{{ nv.maNhanVien }}</td>

        <!-- Tên NV -->
        <td class="text-start">{{ nv.tenNhanVien }}</td>

        <!-- CCCD -->
        <td>{{ nv.canCuocCongDan }}</td>

        <!-- Ngày sinh -->
        <td>{{ formatDate(nv.ngaySinh) }}</td>

        <!-- Giới tính -->
        <td>
            <span class="badge" :class="nv.gioiTinh ? 'bg-info' : 'bg-warning'">
              {{ nv.gioiTinh ? 'Nam' : 'Nữ' }}
            </span>
        </td>

        <!-- Email -->
        <td>{{ nv.email }}</td>

        <!-- SĐT -->
        <td>{{ nv.soDienThoai }}</td>

        <!-- Tên tài khoản -->
        <td><code>{{ nv.tenTaiKhoan }}</code></td>

        <!-- Quyền -->
        <td>
          <span class="badge bg-primary">{{ nv.tenPhanQuyen }}</span>
        </td>

        <!-- Tỉnh -->
        <td>{{ nv.tinhThanhPho }}</td>

        <!-- Quận -->
        <td>{{ nv.quanHuyen }}</td>

        <!-- Xã -->
        <td>{{ nv.xaPhuong }}</td>

        <!-- Địa chỉ cụ thể -->
        <td class="text-start small">{{ nv.diaChiCuThe }}</td>

        <!-- Ảnh -->
        <td>
          <img
              v-if="nv.anhNhanVien"
              :src="getImageUrl(nv.anhNhanVien)"
              alt="Ảnh NV"
              class="img-thumbnail"
              style="width: 50px; height: 50px; object-fit: cover"
          />
          <span v-else class="text-muted">—</span>
        </td>

        <!-- Ghi chú -->
        <td class="text-start small">
            <span v-if="nv.ghiChu" :title="nv.ghiChu">
              {{ nv.ghiChu.length > 20 ? nv.ghiChu.substring(0, 20) + '...' : nv.ghiChu }}
            </span>
          <span v-else class="text-muted">—</span>
        </td>

        <!-- Trạng thái -->
        <td>
          <button
              class="btn btn-sm"
              :class="nv.trangThai === 1 ? 'btn-success' : 'btn-secondary'"
              @click="$emit('toggle', nv.id)"
          >
            {{ nv.trangThai === 1 ? 'Đang làm' : 'Nghỉ' }}
          </button>
        </td>

        <!-- Hành động -->
        <td>
          <button class="btn btn-warning btn-sm me-1" @click="$emit('edit', nv)" title="Sửa">
            Sửa
          </button>
          <button class="btn btn-danger btn-sm" @click="$emit('delete', nv.id)" title="Xóa">
            Xóa
          </button>
        </td>
      </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { defineProps } from 'vue'

defineProps({
  nhanvien: {
    type: Array,
    default: () => []
  }
})

// Format ngày sinh
const formatDate = (date) => {
  if (!date) return '—'
  try {
    const d = new Date(date)
    return d.toLocaleDateString('vi-VN')
  } catch {
    return date
  }
}

// Lấy URL ảnh
const getImageUrl = (filename) => {
  return `http://localhost:8080/uploads/nhanvien/${filename}`
}
</script>

<style scoped>
.table {
  font-size: 0.9rem;
}
.img-thumbnail {
  border: 1px solid #ddd;
}
.badge {
  font-size: 0.8rem;
}
code {
  font-size: 0.8rem;
  background: #f8f9fa;
  padding: 2px 6px;
  border-radius: 4px;
}
</style>