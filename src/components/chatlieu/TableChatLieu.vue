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
              title="Chọn tất cả chất liệu"
            />
          </th>
          <th>STT</th>
          <th>Mã chất liệu</th>
          <th>Tên chất liệu</th>
          <th>Trạng thái</th>
          <th>Thao tác</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(cl, index) in paginatedItems" :key="cl.id">
          <td>
            <input
              type="checkbox"
              :checked="selectedItems.includes(cl.id)"
              @change="toggleSelection(cl.id)"
            />
          </td>
          <td>{{ (currentPage - 1) * itemsPerPage + index + 1 }}</td>
          <td>{{ cl.ma_chat_lieu }}</td>
          <td>{{ cl.ten_chat_lieu }}</td>
          <td>
            <span
              :class="[
                'badge px-3 py-2',
                cl.trang_thai === 'Đang sử dụng' ? 'bg-secondary' : 'bg-warning',
              ]"
              >{{ cl.trang_thai }}</span
            >
          </td>
          <td>
            <div>
              <button class="btn btn-warning btn-sm me-2" @click="$emit('edit', cl)">
                <i class="bi bi-pencil-square"></i>
              </button>
              <button class="btn btn-warning btn-sm me-2" @click="$emit('detail', cl.id)">
                <i class="bi bi-eye-fill"></i>
              </button>
              <div
                class="btn-toggle"
                :class="{
                  active: cl.trang_thai === 'Đang sử dụng',
                  loading: loadingStatus.includes(cl.id),
                }"
                :title="cl.trang_thai"
                @click="toggleStatus(cl)"
              ></div>
            </div>
          </td>
        </tr>
        <tr v-if="paginatedItems.length === 0">
          <td colspan="6" class="text-muted">Không có dữ liệu</td>
        </tr>
      </tbody>
    </table>

    <nav class="d-flex justify-content-between align-items-center">
      <span class="text-muted ms-2"
        >Hiển thị {{ startIndex + 1 }}–{{ endIndex }} / {{ materials.length }} bản ghi</span
      >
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

const props = defineProps({ materials: { type: Array, default: () => [] } })
const localItems = ref([...props.materials])
watch(
  () => props.materials,
  (newVal) => {
    localItems.value = [...newVal]
  },
)

const selectedItems = ref([]),
  loadingStatus = ref([])

const token = localStorage.getItem('token')
if (!token) console.warn('❌ Token không tồn tại. Bạn cần đăng nhập!')

const toggleSelection = (id) => {
  const idx = selectedItems.value.indexOf(id)
  idx > -1 ? selectedItems.value.splice(idx, 1) : selectedItems.value.push(id)
}

const isAllSelected = computed(
  () => localItems.value.length > 0 && selectedItems.value.length === localItems.value.length,
)
const isIndeterminate = computed(
  () => selectedItems.value.length > 0 && selectedItems.value.length < localItems.value.length,
)
const toggleSelectAll = (e) => {
  selectedItems.value = e.target.checked ? localItems.value.map((i) => i.id) : []
}

// 🟡 Toggle trạng thái với token
const toggleStatus = async (item) => {
  if (!item?.id || loadingStatus.value.includes(item.id)) return
  const newStatus = item.trang_thai === 'Đang sử dụng' ? 'Ngừng sử dụng' : 'Đang sử dụng'
  loadingStatus.value.push(item.id)
  try {
    await axios.patch(
      `http://localhost:5000/api/chat-lieu/${item.id}/status`,
      { trang_thai: newStatus },
      { headers: { Authorization: `Bearer ${token}` } } // ✅ Gửi token
    )
    item.trang_thai = newStatus
  } catch (err) {
    console.error('❌ Cập nhật thất bại', err)
    alert('Cập nhật thất bại')
  } finally {
    const idx = loadingStatus.value.indexOf(item.id)
    if (idx > -1) loadingStatus.value.splice(idx, 1)
  }
}

// Pagination
const currentPage = ref(1),
  itemsPerPage = ref(5)
const totalPages = computed(() => Math.ceil(localItems.value.length / itemsPerPage.value))
const startIndex = computed(() => (currentPage.value - 1) * itemsPerPage.value)
const endIndex = computed(() =>
  Math.min(startIndex.value + itemsPerPage.value, localItems.value.length),
)
const paginatedItems = computed(() => localItems.value.slice(startIndex.value, endIndex.value))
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
  background: #ccc;
  border-radius: 15px;
  position: relative;
  cursor: pointer;
  transition: background 0.3s;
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
