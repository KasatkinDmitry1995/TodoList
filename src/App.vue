<script setup lang="ts">
import { onMounted } from 'vue'
import { useTodoStore } from './stores/todoStore'
import TodoForm from './components/TodoForm.vue'
import TodoFilters from './components/TodoFilters.vue'
import TodoList from './components/TodoList.vue' // <-- Импортируем

const store = useTodoStore()

// Загружаем данные при старте
onMounted(() => {
  store.loadTodos()
})
</script>

<template>
  <div id="main">
    <h1>Список задач</h1>
    
    <TodoForm />
    <TodoFilters />
    <TodoList />
  </div>
</template>

<style scoped>
#main {
  max-width: var(--main-width);
  margin: var(--spacing-md) auto;
  font-family: Arial, sans-serif;
  color: var(--color-text-main);
}
</style>