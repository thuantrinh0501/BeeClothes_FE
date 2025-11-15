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
              title="Chọn tất cả tay áo"
            />
          </th>
          <th>STT</th>
          <th>Mã tay áo</th>
          <th>Tên tay áo</th>
          <th>Trạng thái</th>
          <th>Thao tác</th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="(t, index) in paginatedSleeves" :key="t.id">
          <td>
            <input
              type="checkbox"
              :checked="selectedSleeves.includes(t.id)"
              @change="toggleSleeveSelection(t.id)"
            />
          </td>
          <td>{{ (currentPage - 1) * itemsPerPage + index + 1 }}</td>
          <td>{{ t.ma_tay_ao }}</td>
          <td>{{ t.ten_tay_ao }}</td>
          <td>
            <span
              :class="[
                'badge px-3 py-2',
                t.trang_thai === 'Đang sử dụng' ? 'bg-secondary' : 'bg-warning',
              ]"
            >
              {{ t.trang_thai }}
            </span>
          </td>
          <td>
            <div>
              <button class="btn btn-warning btn-sm me-2" @click="$emit('edit', t)">
                <i class="bi bi-pencil-square"></i>
              </button>

              <button class="btn btn-warning btn-sm me-2" @click="$emit('detail', t.id)">
                <i class="bi bi-eye-fill"></i>
              </button>

              <div
                class="btn-toggle"
                :class="{ active: t.trang_thai === 'Đang sử dụng' }"
                :title="t.trang_thai"
                @click="toggleStatus(t)"
              ></div>
            </div>
          </td>
        </tr>

        <tr v-if="paginatedSleeves.length === 0">
          <td colspan="6" class="text-muted">Không có tay áo nào</td>
        </tr>
      </tbody>
    </table>

    <!-- Phân trang -->
    <nav class="d-flex justify-content-between align-items-center">
      <span class="text-muted ms-2">
        Hiển thị {{ startIndex + 1 }}–{{ endIndex }} / {{ sleeves.length }} tay áo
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

// Props
const props = defineProps({
  tayAos: {
    type: Array,
    default: () => [],
  },
})
const emit = defineEmits(['edit', 'view', 'toggle-status', 'selection-change'])

// Danh sách chọn
const selectedSleeves = ref([])

// Reactive copy
const sleeves = ref([...props.tayAos])
watch(
  () => props.tayAos,
  (newVal) => {
    sleeves.value = [...newVal]
    currentPage.value = 1 // reset trang khi thay đổi
  },
)

// Checkbox chọn từng dòng
const toggleSleeveSelection = (id) => {
  const index = selectedSleeves.value.indexOf(id)
  if (index > -1) selectedSleeves.value.splice(index, 1)
  else selectedSleeves.value.push(id)
}

// Checkbox chọn tất cả
const isAllSelected = computed(
  () => sleeves.value.length > 0 && selectedSleeves.value.length === sleeves.value.length,
)
const isIndeterminate = computed(
  () => selectedSleeves.value.length > 0 && selectedSleeves.value.length < sleeves.value.length,
)
const toggleSelectAll = (e) => {
  if (e.target.checked) selectedSleeves.value = sleeves.value.map((t) => t.id)
  else selectedSleeves.value = []
}

// Emit khi danh sách chọn thay đổi
watch(selectedSleeves, (val) => emit('selection-change', val))

/// Đổi trạng thái
const toggleStatus = (t) => {
  t.trang_thai = t.trang_thai === 'Đang sử dụng' ? 'Ngừng sử dụng' : 'Đang sử dụng'
}

// Phân trang
const currentPage = ref(1)
const itemsPerPage = ref(5)
const totalPages = computed(() => Math.ceil(sleeves.value.length / itemsPerPage.value))
const startIndex = computed(() => (currentPage.value - 1) * itemsPerPage.value)
const endIndex = computed(() =>
  Math.min(startIndex.value + itemsPerPage.value, sleeves.value.length),
)
const paginatedSleeves = computed(() => sleeves.value.slice(startIndex.value, endIndex.value))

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

/* Pagination */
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
