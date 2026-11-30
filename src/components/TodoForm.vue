<script setup lang="ts">
import { ref } from 'vue'
import { useTodoStore } from '../stores/todoStore'
import TimePicker from './TimePicker.vue'

const store = useTodoStore()

// Локальное состояние формы (то, что видит пользователь)
const text = ref('')
const date = ref(new Date().toISOString().split('T')[0]) // Сегодня
const duration = ref('00:00')

// Функция отправки
function handleSubmit() {
  if (text.value.trim() === '') return

  // Вызываем экшен из Pinia
  store.addTodo({
    text: text.value.trim(),
    date: date.value || '',
    duration: duration.value
  })

  // Очищаем форму после добавления
  text.value = ''
  duration.value = '00:00'
}
</script>

<template>
  <div class="add-form">
    <input 
      v-model="text" 
      @keyup.enter="handleSubmit" 
      placeholder="Что нужно сделать?" 
      class="text-input"
    />
    
    <input type="date" v-model="date" class="date-input" />
    
    <TimePicker v-model="duration" />
    
    <button @click="handleSubmit" class="add-btn">Добавить</button>
  </div>
</template>

<style scoped>
.add-form {
  display: flex;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-md);
  align-items: center;
}

.date-input, .text-input {
    @apply --input-base;
}

.add-btn {
    padding: var(--spacing-sm) var(--spacing-md);
    font-size: var(--font-size-md);
    cursor: pointer;

    &:hover {background: var(--color-primary-hover);}
}

</style>