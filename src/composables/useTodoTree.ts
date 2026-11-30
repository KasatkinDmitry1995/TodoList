import { type Ref } from 'vue'
import type { Todo } from '../services/todoService'

export function useTodoTree(todos: Ref<Todo[]>) {
  function markChildrenDone(parentId: number) {
    todos.value.forEach(child => {
      if (child.parentId === parentId) {
        child.done = true
        markChildrenDone(child.id)
      }
    })
  }

  function unmarkAllChildrens(parentId: number) {
    todos.value.forEach(child => {
      if (child.parentId === parentId) {
        child.done = false
        unmarkAllChildrens(child.id)
      }
    })
  }

  function updateParentStatus(parentId: number) {
    const parent = todos.value.find(t => t.id === parentId)
    if (!parent) return

    const children = todos.value.filter(t => t.parentId === parentId)
    if (children.length > 0) {
      parent.done = children.every(child => child.done)
      if (parent.parentId) updateParentStatus(parent.parentId)
    }
  }

  function removeWithChildren(id: number) {
    const idsToRemove = new Set<number>()
    function collectIds(taskId: number) {
      idsToRemove.add(taskId)
      todos.value.filter(t => t.parentId === taskId).forEach(t => collectIds(t.id))
    }
    collectIds(id)
    todos.value = todos.value.filter(todo => !idsToRemove.has(todo.id))
  }

  return { markChildrenDone, unmarkAllChildrens, updateParentStatus, removeWithChildren }
}