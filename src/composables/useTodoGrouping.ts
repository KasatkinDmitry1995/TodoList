import { computed, type Ref } from 'vue'
import type { Todo } from '../services/todoService'

export function useTodoGrouping(todos: Ref<Todo[]>, sortOrder: Ref<'asc' | 'desc'>) {
  return computed(() => {
    const groups: Record<string, Todo[]> = {}

    todos.value.forEach(todo => {
      if (todo.parentId !== null || !todo.date) return
      if (!groups[todo.date]) groups[todo.date] = []
      groups[todo.date]!.push(todo)
    })

    let sortedKeys = Object.keys(groups).sort()
    if (sortOrder.value === 'desc') sortedKeys.reverse()

    return sortedKeys.map(date => ({
      date,
      tasks: [...groups[date]!].sort((a, b) => a.order - b.order)
    }))
  })
}