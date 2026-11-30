import { ref } from 'vue'
import { useTodoStore } from '../stores/todoStore'
import type { Todo } from '../services/todoService'

export function useTodoEdit(todo: Todo) {
  const store = useTodoStore()
  const isEditing = ref(false)
  const editText = ref('')

  function startEdit() {
    isEditing.value = true
    editText.value = todo.text
  }

  function saveEdit() {
    if (editText.value.trim() === '') return
    store.updateTodo(todo.id, editText.value.trim())
    isEditing.value = false
  }

  function cancelEdit() {
    isEditing.value = false
    editText.value = ''
  }

  return { isEditing, editText, startEdit, saveEdit, cancelEdit }
}