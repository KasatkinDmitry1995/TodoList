<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Todo } from '../services/todoService'
import { useTodoStore } from '../stores/todoStore';
import { vFocus } from '../directives/focus'
import {Pencil, Trash, CirclePlus, Circle, CircleCheckBig, Clock10, Check, X, GripVertical} from '@lucide/vue'
import { VueDraggable } from 'vue-draggable-plus'
import TodoActions from './TodoActions.vue'
import type { ActionItem } from '../types/actions'

import { useTodoEdit } from '../composables/useTodoEdit'
import { useTodoActions } from '../composables/useTodoActions'

const isAddingSubtask = ref(false)
const subtaskText = ref('')
const todoRef = ref<HTMLElement | null>(null)

// Компонент принимает одну задачу
const props = defineProps<{ todo: Todo }>()
const emit = defineEmits<{
  (e: 'toggle', id: number): void
  (e: 'remove', id: number): void
}>()
const todoStore = useTodoStore()

const { isEditing, editText, startEdit, saveEdit, cancelEdit } = useTodoEdit(props.todo)
// 3. Действия (используют коллбэки для связи с редактированием)
const { currentActions } = useTodoActions(isEditing, isAddingSubtask, {
  onEdit: startEdit,
  onSave: saveEdit,
  onCancel: cancelEdit,
  onRemove: () => emit('remove', props.todo.id)
})

const subtasks = computed(() => {
  const list = todoStore.subtasksByParentId(props.todo.id)
  return [...list].sort((a, b) => a.order - b.order)
})


function saveSubtask() {
  if (subtaskText.value.trim() === '') {
    isAddingSubtask.value = false
    return
  }

  // Вызываем addTodo из Pinia, передавая parentId!
  todoStore.addTodo({
    text: subtaskText.value.trim(),
    duration: '00:00', 
    parentId: props.todo.id, // <-- Вот тут связываем
    date: undefined           // У подзадачи нет своей даты
  })

  subtaskText.value = ''
  isAddingSubtask.value = false
}

function handleReorder(newList: Todo[]) {
  // Собираем только ID в новом порядке
  const orderedIds = newList.map(subtask => subtask.id)
  
  // Отправляем в Pinia один раз
  todoStore.reorderTasks(orderedIds)
}

function formatDuration(durationStr: string) {
  if (!durationStr || durationStr === '00:00') return ''
  
  const [hStr, mStr] = durationStr.split(':') as [string, string]
  const h = parseInt(hStr, 10) || 0
  const m = parseInt(mStr, 10) || 0
  
  const parts = []

  if (h > 0) parts.push(`${h}ч`)
  if (m > 0) parts.push(`${m}м`)
  
  return parts.join(' ')
}

</script>

<template>
    <li class="todo-wrapper">
      <div class="todo-item" :class="{ 'completed': todo.done }" ref="todoRef">
        <label class="checkbox-wrapper">
          <input 
              type="checkbox" 
              :checked="todo.done" 
              @change="emit('toggle', todo.id)"
              class="sr-only"/>
          <span class="-btn">
            <Circle v-show="!todo.done" />
            <CircleCheckBig v-show="todo.done" />
          </span>
        </label>

        <span class="todo-text">
          <textarea
            v-if="isEditing"
            v-model="editText"
            v-focus
            @keyup.enter.exact.prevent="saveEdit"
            @keyup.esc="cancelEdit"
            class="task-input"
          />
          <template v-else>{{ todo.text }}</template>
        </span>

        <span v-if="todo.duration !== '00:00'" class="todo-duration">
            <Clock10 :strokeWidth="1.2"/> 
            <span>{{ formatDuration(todo.duration) }}</span>
        </span>
        <TodoActions 
          :actions="currentActions" 
          :is-editing="isEditing" 
          :todo-ref="todoRef"
          @cancel-edit="cancelEdit"/>
          <span class="drag-handle desktop-only" title="Перетащить" style="display: inline-flex;">
            <GripVertical/>
          </span>
      </div>

      <div v-if="isAddingSubtask" class="subtask-form">
        <textarea 
          v-model="subtaskText" 
          v-focus
          @keyup.enter.exact.prevent="saveSubtask"
          @keyup.esc="isAddingSubtask = false; subtaskText = ''"
          placeholder="Что нужно сделать внутри этой задачи?" 
          class="task-input"
        />
        
        <button @click="saveSubtask" class="save-icon-btn"><Check /></button>
        <button @click="isAddingSubtask = false; subtaskText = ''" class="cancel-icon-btn"><X /></button>
      </div>

      <VueDraggable
      handle=".drag-handle"
      v-if="subtasks.length > 0"
      v-model="subtasks"
      @update:modelValue="handleReorder"
      class="subtasks-list"
      :animation="200"
      >
      <!-- <ul v-if="subtasks.length > 0" class="subtasks-list"> -->
        <TodoItem 
          v-for="sub in subtasks" 
          :key="sub.id" 
          :todo="sub"
          @toggle="emit('toggle', $event)"
          @remove="emit('remove', $event)"
        />
      <!-- //</ul> -->
      </VueDraggable>
    </li>
</template>

<style scoped>

/* ===== Кнопки-иконки ===== */
[class$="-btn"],
[class*="-btn "] {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-xs);
  padding: var(--spacing-xs);
  background: transparent;
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
  font-size: var(--font-size-sm);
  color: var(--color-primary);
  transition: background-color 0.2s, color 0.2s;

  &:hover{ color: var(--color-secondary); }

}

/* ===== Чекбокс ===== */
.checkbox-wrapper {
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-xs);
  cursor: pointer;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

/* ===== Элемент списка ===== */
.todo-wrapper {
  list-style: none;
  margin-bottom: var(--spacing-xs);
}

.todo-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  padding: var(--spacing-xs);
  margin-bottom: var(--spacing-xs);
  background: var(--color-bg-secondary);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  transition: background-color 0.2s, border-color 0.2s;
  color: var(--color-text-main);
}

.todo-item .todo-text {
  flex-grow: 1;
  margin-left: 0; /* отступ теперь через gap */
}

/* ===== Выполненная задача ===== */
.todo-item.completed {
  --btn-color: var(--color-white);
  --btn-color-hover: var(--color-white);
  --color-text-main: var(--color-white);
  --color-text-muted: var(--color-white);
  background-color: var(--color-primary);
  border-color: var(--color-primary-hover);
}

.todo-item.completed [class$="-btn"],
.todo-item.completed [class*="-btn "] {
  color: var(--btn-color);

  &:hover {
    color: var(--btn-color-hover);
    background: transparent;
    opacity: 0.8;
  }

}

/* ===== Длительность ===== */
.todo-duration {
  font-size: var(--font-size-sm);
  padding: var(--spacing-xs);
  display:inline-flex;
  white-space: nowrap;
  align-items: center;
}

/* ===== Подзадачи ===== */
.subtasks-list {
  margin-left: var(--spacing-md);
  margin-top: var(--spacing-xs);
  padding-left: var(--spacing-sm);
  border-left: var(--border-sm) solid var(--color-border);
}

.subtask-form {
  display: flex;
  gap: var(--spacing-sm);
  margin-left: var(--spacing-md);
  margin-top: var(--spacing-xs);
  margin-bottom: var(--spacing-xs);
  padding: var(--spacing-xs);
  background: var(--color-bg-main);
  border: var(--border-xs) dashed var(--color-border);
  border-radius: var(--radius-sm);
}

.task-input {
  
  @apply --input-base(var(--spacing-sm));

  width: 100%;
  min-width: 0;
  resize: none; /* Убираем уголок для ручного изменения размера */
  overflow: hidden; /* Скрываем скроллбар, пока не нужно */
  
  /* 👇 Магия авто-высоты */
  field-sizing: content; /* Новое CSS-свойство (Chrome 123+) */
  max-height: 200px; /* Максимальная высота, чтобы не съело весь экран */
  overflow-y: auto; /* Если текст больше 200px, появляется скролл */

}

</style>