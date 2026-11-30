import { computed, type Ref } from 'vue'
import { Pencil, Trash, CirclePlus, Check, X } from '@lucide/vue'
import type { ActionItem } from '../types/actions'

interface UseActionsOptions {
  onEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
  onRemove: () => void;
}

export function useTodoActions(isEditing: Ref<boolean>, isAddingSubtask: Ref<boolean>, options: UseActionsOptions) {
  const currentActions = computed<ActionItem[]>(() => {
    if (isEditing.value) {
      return [
        { id: 'save', label: 'Сохранить', icon: Check, handler: options.onSave },
        { id: 'cancel', label: 'Отмена', icon: X, handler: options.onCancel }
      ]
    }

    return [
      { id: 'edit', label: 'Редактировать', icon: Pencil, handler: options.onEdit },
      { id: 'add-sub', label: 'Подзадача', icon: CirclePlus, handler: () => { isAddingSubtask.value = true } },
      { id: 'delete', label: 'Удалить', icon: Trash, handler: options.onRemove, isDanger: true }
    ]
  })

  return { currentActions }
}