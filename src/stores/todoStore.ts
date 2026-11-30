// src/stores/todoStore.ts
import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { todoService, type Todo } from '../services/todoService'

import { useTodoTree } from '../composables/useTodoTree'
import { useTodoGrouping } from '../composables/useTodoGrouping'

export const useTodoStore = defineStore('todo', () => {
  // ==========================================
  // 1. STATE (Данные)
  // ==========================================
  const todos = ref<Todo[]>([])
  const filters = ref({
    status: 'all' as 'all' | 'active' | 'completed',
    dateSortOrder: 'asc' as 'asc' | 'desc'
  })
  const collapsedGroups = ref<Record<string, boolean>>({})

  const { 
    markChildrenDone, 
    unmarkAllChildrens, 
    updateParentStatus, 
    removeWithChildren } = useTodoTree(todos)

  // Отфильтрованный список для отображения
  const filteredTodos = computed(() => {
    if (filters.value.status === 'active') return todos.value.filter(todo => !todo.done)
    if (filters.value.status === 'completed') return todos.value.filter(todo => todo.done)
    return todos.value
  })

   // Группировка (вызов композабла)
  const sortOrderRef = computed(() => filters.value.dateSortOrder)
  const groupedTodos = useTodoGrouping(filteredTodos, sortOrderRef)

  const subtasksByParentId = computed(() => {
    // 1. Группируем все задачи по parentId один раз (при изменении todos)
    const map = new Map<number, Todo[]>()
    
    todos.value.forEach(todo => {
      if (todo.parentId !== null) {
        if (!map.has(todo.parentId)) map.set(todo.parentId, [])
        map.get(todo.parentId)!.push(todo)
      }
    })
    
    // 2. Возвращаем функцию, которая просто достает готовый массив
    return (parentId: number) => map.get(parentId) || []
  })

  function reorderTasks(orderedIds: number[]) {
    // 1. Проходимся по переданным ID
    orderedIds.forEach((id, index) => {
      const todo = todos.value.find(t => t.id === id)
      if (todo) {
        // 2. Меняем order. Так как мы внутри одной синхронной функции,
        // Vue сделает только одну перерисовку в конце.
        todo.order = index + 1
      }
    })
  }

  // ==========================================
  // 2. ACTIONS (Методы)
  // ==========================================
  
  // Загрузка при старте
  async function loadTodos() {
    todos.value = await todoService.getTodos()
  }

  // Добавление
 function addTodo(newTodoData: { 
  text: string; 
  date?: string; 
  duration: string; 
  parentId?: number | null 
}) {
  todos.value.push({
    id: Date.now(),
    text: newTodoData.text,
    done: false,
    duration: newTodoData.duration,
    date: newTodoData.date,
    parentId: newTodoData.parentId || null,
    order: Date.now() // Если не передали — значит это главная задача
  })
}

  function updateTodo(id: number, text: string){
    const todo = todos.value.find(t => t.id === id)
    if(!todo) return
    todo.text = text
  }

  // Переключение галочки
  function toggleTodo(id: number) {
    const todo = todos.value.find(t => t.id === id)

    if (!todo) return
  
    const newStatus = !todo.done
    todo.done = newStatus

    if (newStatus) markChildrenDone(todo.id)
    else  unmarkAllChildrens(todo.id)

    if (todo.parentId) updateParentStatus(todo.parentId)

  }

  function toggleGroup(date: string) {
    collapsedGroups.value[date] = !collapsedGroups.value[date]
  }

  // ==========================================
  // 4. WATCHER (Автосохранение)
  // ==========================================
  // Следим за массивом todos и сохраняем при любом изменении
  watch(todos, async (newTodos) => {
    await todoService.saveTodos(newTodos)
  }, { deep: true })

  // Возвращаем всё, что должно быть доступно компонентам
  return {
    todos,
    filters,
    filteredTodos,
    loadTodos,
    addTodo,
    removeTodo: removeWithChildren,
    toggleTodo,
    groupedTodos,
    collapsedGroups,
    toggleGroup,
    subtasksByParentId,
    updateTodo,
    reorderTasks
  }
})