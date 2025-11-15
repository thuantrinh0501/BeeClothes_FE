<!-- src/components/MenuItem.vue -->
<template>
  <li
    :class="[
      'menu-item',
      {
        'submenu-parent': item.isSubmenu,
        'active-item': isParentActive,
        'is-open': item.isSubmenu && item.isOpen,
      },
    ]"
    @click="toggleItem"
    @mouseleave="handleMenuItemLeave"
  >
    <div class="menu-title">
      <i :class="item.icon"></i>
      <span v-show="!isCollapsed">{{ item.name }}</span>
      <i
        v-if="item.isSubmenu && !isCollapsed"
        class="fas fa-chevron-down ms-auto submenu-icon"
      ></i>
    </div>

    <!-- Submenu -->
    <ul
      v-if="item.isSubmenu && item.isOpen && !isCollapsed"
      class="submenu"
      @mouseenter="handleSubmenuEnter"
    >
      <li
        v-for="child in item.children"
        :key="child.name"
        :class="['submenu-item', { 'active-child': isChildActive(child.routeName) }]"
        @click.stop="clickSubItem(child)"
      >
        {{ child.name }}
      </li>
    </ul>
  </li>
</template>

<script setup>
import { ref, computed } from 'vue'           // ĐÃ THÊM
import { useRoute, useRouter } from 'vue-router'
import { inject } from 'vue'

const props = defineProps(['item', 'isCollapsed'])
const emit = defineEmits(['navigate', 'toggle'])

const route = useRoute()
const router = useRouter()

// SỬA: Dùng ref() đúng cách
const currentProductId = inject('currentProductId', ref(null))

// SỬA: Dùng props.item thay vì item.value
const isChildActive = (routeName) => route?.name === routeName

const isParentActive = computed(() =>
  props.item.isSubmenu
    ? props.item.children.some((c) => c.routeName === route?.name)
    : props.item.routeName === route?.name
)

const toggleItem = () => emit('toggle', props.item)

const handleMenuItemLeave = () => {
  if (props.item.isSubmenu && props.item.isOpen) {
    setTimeout(() => {
      props.item.isOpen = false
    }, 300)
  }
}

const handleSubmenuEnter = () => {
  if (props.item.isSubmenu) props.item.isOpen = true
}

const clickSubItem = (child) => {
  if (child.routeName === 'Biến thể sản phẩm' && currentProductId.value) {
    router.push({
      name: 'Biến thể sản phẩm theo sản phẩm',
      params: { id: currentProductId.value }
    })
  } else {
    emit('navigate', child.routeName)
  }
}
</script>

<style scoped>
/* GIỮ NGUYÊN 100% STYLE CỦA BOSS */
.menu-item { margin-bottom: 4px; }
.menu-title {
  display: flex; align-items: center; padding: 12px 20px;
  font-size: 15px; font-weight: 500; color: #374151;
  border-radius: 8px; margin: 0 12px; transition: all 0.2s ease;
  cursor: pointer; white-space: nowrap;
}
.menu-title i { font-size: 18px; width: 24px; text-align: center; color: #6b7280; }
.menu-title span { flex: 1; margin-left: 12px; }
.submenu-icon { font-size: 12px; transition: transform 0.2s; }
.is-open .submenu-icon { transform: rotate(180deg); }
.menu-title:hover { background: #ffd600; color: #333; font-weight: 600; }
.menu-title:hover i { color: #333; }
.active-item > .menu-title,
.is-open > .menu-title {
  background: #ffd600; color: #333; border-left: 4px solid #f0a500; font-weight: 600;
}
.submenu { list-style: none; padding: 0; margin: 4px 12px 8px; max-height: 0; overflow: hidden; transition: max-height 0.3s ease, padding 0.3s ease; }
.is-open > .submenu { max-height: 600px; padding: 8px 0; }
.submenu-item {
  padding: 10px 16px 10px 48px; font-size: 14px; color: #4b5563;
  border-radius: 6px; margin: 2px 8px; cursor: pointer; transition: all 0.2s ease;
}
.submenu-item:hover { background: #ffd600; color: #333; font-weight: 600; }
.submenu-item.active-child { background: #ffd600; color: #333; font-weight: 600; border-left: 3px solid #f0a500; }
</style>