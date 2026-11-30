<script setup lang="ts">
import { useTodoStore } from '../stores/todoStore'
import { storeToRefs } from 'pinia'

const store = useTodoStore()
const { filters } = storeToRefs(store)

function toggleSort() {
  filters.value.dateSortOrder = filters.value.dateSortOrder === 'asc' ? 'desc' : 'asc'
}

</script>

<template>
    <div class="filters-panel">
        <div class="filter-row">
            <div class="filter-group">
                <button 
                    @click="filters.status = 'all'" 
                    :class="{ active: filters.status === 'all' }"
                >Все</button>
                <button 
                    @click="filters.status = 'active'" 
                    :class="{ active: filters.status === 'active' }"
                >Активные</button>
                <button 
                    @click="filters.status = 'completed'" 
                    :class="{ active: filters.status === 'completed' }"
                >Выполненные</button>
            </div>

            <button @click="toggleSort" class="sort-btn" title="Изменить порядок дат">
                {{ filters.dateSortOrder === 'asc' ? '📅 Старые сначала' : '📅 Новые сначала' }}
            </button>
        </div>
    </div>
</template>

<style scoped>
.filters-panel {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-md);
}

/* Стили для "таблеток" */
.filter-group {
  display: flex;
  gap: var(--spacing-sm);
  background: var(--color-primary);
  padding: var(--spacing-xs);
  border-radius: var(--radius-md);
  width: fit-content; /* Чтобы фон не растягивался на всю ширину */
}

.filter-group button {
  border: none;
  background: transparent;
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--radius-sm);
  font-size: var(--font-size-md);
  color: var(--color-white);
  cursor: pointer;
}

.filter-group button:hover {
  color: var(--color-text-main);
}

/* Активная кнопка */
.filter-group button.active {
  background: var(--color-bg-main);
  color: var(--color-primary);
  font-weight: bold;
}
.filter-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--spacing-sm);
}

.sort-btn {
  background: var(--color-bg-main);
  border: var(--border-xs) solid var(--color-border);
  color: var(--color-text-main);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  cursor: pointer;
}

.sort-btn:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}
</style>