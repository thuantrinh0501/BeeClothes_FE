<template>
  <div
    class="modal fade show d-block"
    tabindex="-1"
    aria-labelledby="importExcelModalLabel"
    aria-hidden="true"
  >
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title" id="importExcelModalLabel">Nhập Hóa Đơn Từ Excel</h5>
          <button
            type="button"
            class="btn-close"
            @click="$emit('close')"
            aria-label="Đóng"
          ></button>
        </div>
        <div class="modal-body">
          <form id="importExcelForm" enctype="multipart/form-data" @submit.prevent="importFile">
            <div class="mb-3">
              <label for="excelFile" class="form-label">Chọn tệp Excel</label>
              <input
                type="file"
                class="form-control"
                id="excelFile"
                ref="excelFile"
                accept=".xlsx,.xls"
                required
              />
            </div>
            <button type="submit" class="btn btn-primary">Tải Lên</button>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

defineEmits(['close', 'import'])
const excelFile = ref(null)

const importFile = () => {
  const file = excelFile.value.files[0]
  if (file) {
    emit('import', file)
  }
}
</script>
