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
              title="Chọn tất cả danh mục"
            />
          </th>
          <th>STT</th>
          <th>Mã danh mục</th>
          <th>Tên danh mục</th>
          <th>Trạng thái</th>
          <th>Thao tác</th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="(dm, index) in paginatedDanhMuc" :key="dm.id">
          <td>
            <input
              type="checkbox"
              :checked="selectedDanhMuc.includes(dm.id)"
              @change="toggleDanhMucSelection(dm.id)"
            />
          </td>
          <td>{{ (currentPage - 1) * itemsPerPage + index + 1 }}</td>
          <td>{{ dm.ma_danh_muc }}</td>
          <td>{{ dm.ten_danh_muc }}</td>
          <td>
            <span
              :class="[
                'badge px-3 py-2',
                dm.trang_thai === 'Đang sử dụng' ? 'bg-secondary' : 'bg-warning',
              ]"
            >
              {{ dm.trang_thai }}
            </span>
          </td>
          <td>
            <div>
              <button class="btn btn-warning btn-sm me-2" @click="$emit('edit', dm)">
                <i class="bi bi-pencil-square"></i>
              </button>

              <button class="btn btn-warning btn-sm me-2" @click="$emit('detail', dm.id)">
                <i class="bi bi-eye-fill"></i>
              </button>

              <!-- Toggle trạng thái -->
              <div
                class="btn-toggle"
                :class="{
                  active: dm.trang_thai === 'Đang sử dụng',
                  loading: loadingStatus.includes(dm.id),
                }"
                :title="dm.trang_thai"
                @click="toggleStatus(dm)"
              ></div>
            </div>
          </td>
        </tr>

        <tr v-if="paginatedDanhMuc.length === 0">
          <td colspan="6" class="text-muted">Không có danh mục nào</td>
        </tr>
      </tbody>
    </table>

    <!-- Phân trang -->
    <nav class="d-flex justify-content-between align-items-center">
      <span class="text-muted ms-2">
        Hiển thị {{ startIndex + 1 }}–{{ endIndex }} / {{ danhMuc.length }} danh mục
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
import axios from 'axios'

const props = defineProps({
  danhMuc: {
    type: Array,
    default: () => [],
  },
})

const localDanhMuc = ref([...props.danhMuc])
watch(
  () => props.danhMuc,
  (newVal) => {
    localDanhMuc.value = [...newVal]
  },
)

const selectedDanhMuc = ref([])
const loadingStatus = ref([])

const toggleDanhMucSelection = (id) => {
  const index = selectedDanhMuc.value.indexOf(id)
  if (index > -1) selectedDanhMuc.value.splice(index, 1)
  else selectedDanhMuc.value.push(id)
}

const isAllSelected = computed(
  () => localDanhMuc.value.length > 0 && selectedDanhMuc.value.length === localDanhMuc.value.length,
)
const isIndeterminate = computed(
  () =>
    selectedDanhMuc.value.length > 0 && selectedDanhMuc.value.length < localDanhMuc.value.length,
)
const toggleSelectAll = (e) => {
  if (e.target.checked) selectedDanhMuc.value = localDanhMuc.value.map((d) => d.id)
  else selectedDanhMuc.value = []
}

// 🔹 Toggle trạng thái
const toggleStatus = async (dm) => {
  if (!dm?.id) {
    console.warn('⚠️ ID danh mục không tồn tại', dm)
    return
  }
  if (loadingStatus.value.includes(dm.id)) return

  const oldStatus = dm.trang_thai
  const newStatus = oldStatus === 'Đang sử dụng' ? 'Ngừng sử dụng' : 'Đang sử dụng'

  loadingStatus.value.push(dm.id)

  try {
    // Debug URL và data
    const url = `http://localhost:5000/api/danh-muc/${dm.id}/status`
    console.log('PATCH URL:', url, 'Payload:', { trang_thai: newStatus })

    const res = await axios.patch(url, { trang_thai: newStatus })

    console.log('✅ Response:', res.data)
    dm.trang_thai = newStatus
  } catch (err) {
    console.error('❌ Cập nhật trạng thái thất bại:', err.response?.status, err.message)
    alert('Cập nhật trạng thái thất bại. Vui lòng thử lại.')
  } finally {
    const idx = loadingStatus.value.indexOf(dm.id)
    if (idx > -1) loadingStatus.value.splice(idx, 1)
  }
}

// Pagination
const currentPage = ref(1)
const itemsPerPage = ref(5)
const totalPages = computed(() => Math.ceil(localDanhMuc.value.length / itemsPerPage.value))
const startIndex = computed(() => (currentPage.value - 1) * itemsPerPage.value)
const endIndex = computed(() =>
  Math.min(startIndex.value + itemsPerPage.value, localDanhMuc.value.length),
)
const paginatedDanhMuc = computed(() => localDanhMuc.value.slice(startIndex.value, endIndex.value))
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

/* Pagination style */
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
