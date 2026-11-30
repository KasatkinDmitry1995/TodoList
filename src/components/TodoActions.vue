<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { MoreVertical } from '@lucide/vue'
import type { ActionItem } from '../types/actions'
import { vClickOutside } from '../directives/clickOutside'

const props = defineProps<{
  actions: ActionItem[];
  isEditing: boolean;
  todoRef: HTMLElement | null;
}>()

const emit = defineEmits<{
  (e: 'cancel-edit'): void; // Сообщаем родителю, что надо отменить редактирование
}>()

// Состояние открыто/закрыто
const isMenuOpen = ref(false)
const menuRef = ref<HTMLElement | null>(null)

// Если перешли в режим редактирования, принудительно открываем меню,
// чтобы сразу показать кнопки Сохранить/Отмена
watch(() => props.isEditing, (newVal) => {
  if (newVal) isMenuOpen.value = true
})

// Вспомогательная функция для клика
function handleAction(handler: () => void) {
  handler()
  if (!props.isEditing) isMenuOpen.value = false
}

// Функция открытия (вызывается по клику на кнопку)
function toggleMenu() {
  isMenuOpen.value = !isMenuOpen.value
}

// Функция закрытия (вызывается директивой при клике вне)
function closeMenu() {
  if (isMenuOpen.value) isMenuOpen.value = false
}

// Передаем в директиву функцию закрытия и функцию, которая возвращает меню
const clickOutsideOptions = computed(() => ({
  onClose: () => {
    if (isMenuOpen.value) isMenuOpen.value = false
    if (props.isEditing) emit('cancel-edit')
  },
  ignore: () => [menuRef.value, props.todoRef]// Теперь ref доступен!
}))

</script>

<template>
  <div class="actions-container" :class="{'menuOpened': isMenuOpen}" v-click-outside="clickOutsideOptions" ref="menuRef">

    <button 
        v-if="isMenuOpen"
        v-for="action in actions" 
        :key="action.id"
        :title="action.label"
        :class="{ 'danger': action.isDanger }"
        @click="handleAction(action.handler)"
    >
        <component :is="action.icon"/>
        <!-- Текст показываем только на мобилках (в CSS это спрячем на десктопе) -->
        <span class="action-label">{{ action.label }}</span>
    </button>
    <button 
      v-if="!isMenuOpen" 
      class="more-btn" 
      @click.stop="toggleMenu"
    >
      <MoreVertical/>
    </button>

  </div>
</template>

<style scoped>

.more-btn {
  background: transparent;
  border: none;
  color: var(--color-text-muted);
  cursor: pointer;
  padding: var(--spacing-xs);
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;

  &:hover {
    background: var(--color-bg-secondary);
  }
}

.actions-container {

    display:flex;

    button {
      background: transparent;
      border: none;
      color: var(--color-text-muted);
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: var(--spacing-xs);
      transition: all 0.2s;
      padding: var(--spacing-xs);

      &:hover{
        color: var(--color-primary);
      }

    }
}

/* Прячем текст кнопок на десктопе */
.action-label {
  display: none; 
}

/* --- МОБИЛЬНАЯ ВЕРСИЯ --- */
@media (max-width: 768px) {

  .actions-container.menuOpened {
    * { color: var(--color-primary)}
    /* На мобилках меню выезжает снизу (Bottom Sheet) */
    position: fixed !important;
    bottom: 0 !important;
    left: 0 !important;
    right: 0 !important;
    top: auto;
    transform: none;
    margin: 0;
    flex-direction: column;
    padding: var(--spacing-md);
    box-shadow: 0 -4px 25px var(--color-primary);
    background-color: var(--color-bg-secondary);

    button {
      width: 100%;
      justify-content: flex-start;
      padding: var(--spacing-md);
      font-size: var(--font-size-md);
    }

  }

  /* На мобилках показываем текст */
  .action-label {
    display: inline;
  }
}
</style>