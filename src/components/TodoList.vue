<script setup lang="ts">
import { useTodoStore } from '../stores/todoStore'
import { storeToRefs } from 'pinia'
import TodoItem from './TodoItem.vue'
import { VueDraggable } from 'vue-draggable-plus'
import type { Todo } from '../services/todoService'

const store = useTodoStore()
const { groupedTodos, collapsedGroups } = storeToRefs(store)


function handleReorder(updatedTasks: Todo[]) {
  const orderedIds = updatedTasks.map(task => task.id)
  store.reorderTasks(orderedIds) 
}

</script>

<template>
  <div class="todo-list-container">

    <p v-if="Object.keys(groupedTodos).length === 0" class="empty-state">
      Задач не найдено 📭
    </p>

    <div v-for="group in groupedTodos" :key="group.date" class="date-group">
      
      <!-- Кликабельный заголовок -->
      <div class="date-header" @click="store.toggleGroup(group.date)">
        <span class="arrow">{{ collapsedGroups[group.date] ? '▶' : '▼' }}</span>
        <span class="date-text">{{ group.date }}</span>
        <span class="task-count">({{ group.tasks?.length }})</span>
      </div>

      <VueDraggable
      handle=".drag-handle"
      v-if="!collapsedGroups[group.date]"
      :model-value="group.tasks || []"
      @update:model-value="handleReorder($event)"
      class="todo-list"
      :animation="200"
      >
        <template v-if="!collapsedGroups[group.date]">
          <TodoItem 
            v-for="todo in group.tasks" 
            :key="todo.id" 
            :todo="todo"
            @toggle="store.toggleTodo"
            @remove="store.removeTodo"
          />
        </template>
      </VueDraggable>
      <!-- </ul> -->

    </div>
  </div>
</template>

<style scoped>

.date-group {
  margin-bottom: var(--spacing-md);
}

.date-header {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) 0;
  margin-bottom: var(--spacing-sm);
  border-bottom: var(--border-sm) solid var(--color-border);
  cursor: pointer;
  user-select: none;
  transition: color 0.2s;
}

.date-header:hover {
  color: var(--color-primary);
}

.arrow {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
}

.date-text {
  font-size: var(--font-size-md);
  font-weight: bold;
  color: var(--color-text-main);
}

.task-count {
  font-size: var(--font-size-md);
  color: var(--color-text-muted);
  margin-left: auto;
}

.todo-list {
  list-style: none;
  padding-left: 0;
}

.empty-state {
  text-align: center;
  color: var(--color-text-muted);
  padding: var(--spacing-md);
  background: var(--color-bg-secondary);
  border-radius: var(--radius-md);
}
</style>