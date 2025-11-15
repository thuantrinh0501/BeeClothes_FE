<template>
  <div>
    <!-- Bảng sản phẩm -->
    <table class="table table-bordered align-middle text-center">
      <thead class="table-light">
        <tr>
          <th>
            <input
              type="checkbox"
              :checked="isAllSelected"
              :indeterminate="isIndeterminate"
              @change="toggleSelectAll"
              title="Chọn tất cả sản phẩm"
            />
          </th>
          <th>STT</th>
          <th>Mã Sản Phẩm</th>
          <th>Chât Liệu</th>
          <th>Nhà Sản Xuất</th>
          <th>Cổ Áo</th>
          <th>Tay Áo</th>
          <th>Kiểu Dáng</th>
          <th>Họa Tiết</th>
          <th>Màu Sắc</th>
          <th>Kích Cỡ</th>
          <th>Số lượng</th>
          <th>Giá bán</th>
          <th>Trạng thái</th>
          <th>Thao tác</th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="(p, index) in paginatedProducts" :key="p.id">
          <td>
            <input
              type="checkbox"
              :checked="selectedProducts.includes(p.id_san_pham)"
              @change="toggleProductSelection(p.id_san_pham)"
            />
          </td>
          <td>{{ (currentPageValue - 1) * itemsPerPage + index + 1 }}</td>
          <td>{{ p.ma_san_pham }}</td>
          <td>{{ p.chat_lieu }}</td>
          <td>{{ p.nha_san_xuat }}</td>
          <td>{{ p.co_ao }}</td>
          <td>{{ p.tay_ao }}</td>
          <td>{{ p.kieu_dang }}</td>
          <td>{{ p.hoa_tiet }}</td>
          <td>{{ p.mau_sac }}</td>
          <td>{{ p.kich_co }}</td>
          <td>{{ p.so_luong }}</td>
          <td>{{ formatPrice(p.gia_ban) }}</td>
          <td>
            <span
              :class="[
                'badge px-3 py-2',
                p.trang_thai === 'Đang bán' ? 'bg-secondary' : 'bg-warning',
              ]"
            >
              {{ p.trang_thai }}
            </span>
          </td>
          <td>
            <div class="d-flex align-items-center justify-content-center">
              <button class="btn btn-warning btn-sm me-2" @click="$emit('edit', p.id_san_pham)">
                <i class="bi bi-pencil-square"></i>
              </button>
              <button class="btn btn-warning btn-sm me-2">
                <i class="bi bi-eye-fill"></i>
              </button>
              <div
                class="btn-toggle"
                :class="{ active: p.trang_thai === 'Đang bán' }"
                :title="p.trang_thai"
                @click="$emit('toggleStatus', p)"
              ></div>
            </div>
          </td>
        </tr>

        <tr v-if="!products || products.length === 0">
          <td colspan="11" class="text-muted">Không có sản phẩm nào</td>
        </tr>
      </tbody>
    </table>

    <!-- Phân trang -->
    <nav class="d-flex justify-content-between align-items-center mt-2">
      <span class="text-muted ms-2">
        Hiển thị {{ startIndex + 1 }}–{{ endIndex }} / {{ products?.length || 0 }} sản phẩm
      </span>

      <ul class="pagination m-0">
        <li class="page-item" :class="{ disabled: currentPageValue === 1 }">
          <button class="page-link" @click="prevPage">Trước</button>
        </li>

        <li
          v-for="page in totalPages"
          :key="page"
          class="page-item"
          :class="{ active: page === currentPageValue }"
        >
          <button class="page-link" @click="goToPage(page)">{{ page }}</button>
        </li>

        <li class="page-item" :class="{ disabled: currentPageValue === totalPages }">
          <button class="page-link" @click="nextPage">Sau</button>
        </li>
      </ul>
    </nav>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  products: {
    type: Array,
    default: () => [],
  },
  currentPage: {
    type: Number,
    default: 1,
  },
  perPage: {
    type: Number,
    default: 10,
  },
})

const emit = defineEmits(['update:currentPage', 'edit', 'toggleStatus'])

// --- Current page với v-model support ---
const currentPageValue = ref(props.currentPage)
watch(currentPageValue, (val) => emit('update:currentPage', val))
watch(
  () => props.currentPage,
  (val) => (currentPageValue.value = val || 1),
)

// --- Phân trang ---
const itemsPerPage = props.perPage
const totalPages = computed(() => Math.ceil((props.products?.length || 0) / itemsPerPage))
const startIndex = computed(() => (currentPageValue.value - 1) * itemsPerPage)
const endIndex = computed(() =>
  Math.min(startIndex.value + itemsPerPage, props.products?.length || 0),
)
const paginatedProducts = computed(() =>
  (props.products || []).slice(startIndex.value, endIndex.value),
)

const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value) currentPageValue.value = page
}
const prevPage = () => {
  if (currentPageValue.value > 1) currentPageValue.value--
}
const nextPage = () => {
  if (currentPageValue.value < totalPages.value) currentPageValue.value++
}

// --- Checkbox ---
const selectedProducts = ref([])
const toggleProductSelection = (id) => {
  const idx = selectedProducts.value.indexOf(id)
  if (idx > -1) selectedProducts.value.splice(idx, 1)
  else selectedProducts.value.push(id)
}
const isAllSelected = computed(
  () => props.products.length && selectedProducts.value.length === props.products.length,
)
const isIndeterminate = computed(
  () => selectedProducts.value.length > 0 && selectedProducts.value.length < props.products.length,
)
const toggleSelectAll = (e) => {
  selectedProducts.value = e.target.checked ? props.products.map((p) => p.id_san_pham) : []
}

// --- Format ---
const formatPrice = (num) =>
  num ? num.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' }) : ''
</script>

<style scoped>
.btn-toggle {
  display: inline-block;
  width: 35px;
  height: 20px;
  background-color: #ccc;
  border-radius: 15px;
  position: relative;
  cursor: pointer;
  transition: background-color 0.3s;
}
.btn-toggle::before {
  content: '';
  position: absolute;
  width: 16px;
  height: 16px;
  background: #fff;
  border-radius: 50%;
  top: 2px;
  left: 2px;
  transition: transform 0.3s;
}
.btn-toggle.active {
  background-color: #198754;
}
.btn-toggle.active::before {
  transform: translateX(15px);
}
.pagination .page-item.active .page-link {
  background-color: #6c757d;
  border-color: #6c757d;
  color: #fff;
  font-weight: 600;
}
.pagination .page-link {
  color: #6c757d;
  border-radius: 8px;
  margin: 0 3px;
  border-color: #dee2e6;
  transition: all 0.25s;
}
.pagination .page-link:hover {
  background-color: #f1f1f1;
  border-color: #bdbdbd;
  color: #000;
}
.pagination .page-item.disabled .page-link {
  color: #b3b3b3;
  background-color: #f8f9fa;
  border-color: #dee2e6;
  cursor: not-allowed;
  opacity: 0.7;
}
</style>
