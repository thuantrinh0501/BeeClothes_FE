<template>
  <div>
    <table class="table table-bordered align-middle text-center">
      <thead class="table-light">
        <tr>
          <th>
            <input
              type="checkbox"
              :checked="isAllSelected"
              :indeterminate="isIndeterminate"
              @change="toggleSelectAll"
              title="Chọn tất cả cổ áo"
            />
          </th>
          <th>STT</th>
          <th>Mã cổ áo</th>
          <th>Tên cổ áo</th>
          <th>Trạng thái</th>
          <th>Thao tác</th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="(c, index) in paginatedCoAos" :key="c.id">
          <td>
            <input
              type="checkbox"
              :checked="selectedCoAos.includes(c.id)"
              @change="toggleSelection(c.id)"
            />
          </td>
          <td>{{ (currentPage - 1) * itemsPerPage + index + 1 }}</td>
          <td>{{ c.ma_co_ao }}</td>
          <td>{{ c.ten_co_ao }}</td>
          <td>
            <span
              :class="[
                'badge px-3 py-2',
                c.trang_thai === 'Đang sử dụng' ? 'bg-secondary' : 'bg-warning',
              ]"
            >
              {{ c.trang_thai }}
            </span>
          </td>
          <td>
            <button class="btn btn-warning btn-sm me-2" @click="$emit('edit', c)">
              <i class="bi bi-pencil-square"></i>
            </button>
            <button class="btn btn-warning btn-sm me-2" @click="$emit('detail', c.id)">
              <i class="bi bi-eye-fill"></i>
            </button>
            <div
              class="btn-toggle"
              :class="{ active: c.trang_thai === 'Đang sử dụng' }"
              :title="c.trang_thai"
              @click="toggleStatus(c)"
            ></div>
          </td>
        </tr>

        <tr v-if="paginatedCoAos.length === 0">
          <td colspan="6" class="text-muted">Không có cổ áo nào</td>
        </tr>
      </tbody>
    </table>

    <!-- Pagination -->
    <nav class="d-flex justify-content-between align-items-center">
      <span class="text-muted ms-2">
        Hiển thị {{ startIndex + 1 }}–{{ endIndex }} / {{ coAos.length }} cổ áo
      </span>

      <ul class="pagination m-0">
        <li class="page-item" :class="{ disabled: currentPage === 1 }">
          <button class="page-link" @click="prevPage">Trước</button>
        </li>

        <li
          v-for="page in totalPages"
          :key="page"
          class="page-item"
          :class="{ active: page === currentPage }"
        >
          <button class="page-link" @click="goToPage(page)">{{ page }}</button>
        </li>

        <li class="page-item" :class="{ disabled: currentPage === totalPages }">
          <button class="page-link" @click="nextPage">Sau</button>
        </li>
      </ul>
    </nav>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  coAos: {
    type: Array,
    default: () => [],
  },
})
const emit = defineEmits(['edit', 'view', 'toggle-status', 'selection-change'])

// Lấy token
const token = localStorage.getItem('token')

// Selected items
const selectedCoAos = ref([])

// Reactive copy của props để phân trang
const coAos = ref([...props.coAos])
watch(
  () => props.coAos,
  (newVal) => {
    coAos.value = Array.isArray(newVal) ? [...newVal] : []
    currentPage.value = 1
    selectedCoAos.value = []
  },
)

// Checkbox
const toggleSelection = (id) => {
  const idx = selectedCoAos.value.indexOf(id)
  if (idx > -1) selectedCoAos.value.splice(idx, 1)
  else selectedCoAos.value.push(id)
}

const isAllSelected = computed(
  () => coAos.value.length > 0 && selectedCoAos.value.length === coAos.value.length,
)
const isIndeterminate = computed(
  () => selectedCoAos.value.length > 0 && selectedCoAos.value.length < coAos.value.length,
)
const toggleSelectAll = (e) => {
  selectedCoAos.value = e.target.checked ? coAos.value.map((c) => c.id) : []
}
watch(selectedCoAos, (val) => emit('selection-change', val))

// Đổi trạng thái
const toggleStatus = (c) => {
  c.trang_thai = c.trang_thai === 'Đang sử dụng' ? 'Ngừng sử dụng' : 'Đang sử dụng'

  // Khi cần gửi request lên server kèm token:
  emit('toggle-status', { id: c.id, trang_thai: c.trang_thai, token })
}

// Pagination
const currentPage = ref(1)
const itemsPerPage = ref(5)
const totalPages = computed(() => Math.ceil(coAos.value.length / itemsPerPage.value))
const startIndex = computed(() => (currentPage.value - 1) * itemsPerPage.value)
const endIndex = computed(() => Math.min(startIndex.value + itemsPerPage.value, coAos.value.length))
const paginatedCoAos = computed(() => coAos.value.slice(startIndex.value, endIndex.value))

const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value) currentPage.value = page
}
const prevPage = () => {
  if (currentPage.value > 1) currentPage.value--
}
const nextPage = () => {
  if (currentPage.value < totalPages.value) currentPage.value++
}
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
  background-color: #8d8d7b;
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
