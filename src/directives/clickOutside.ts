import type { Directive } from 'vue'

type IgnoreTarget = HTMLElement | null | undefined | (() => any)
interface ClickOutsideOptions {
  onClose: () => void;
  ignore?: IgnoreTarget | IgnoreTarget[];
}

export const vClickOutside: Directive<HTMLElement, ClickOutsideOptions> = {
  mounted(el, binding) {
    const options = binding.value

    // 👇 Рекурсивная функция проверки
    const isTargetIgnored = (ignoreItem: any, target: Node): boolean => {
      if (!ignoreItem) return false

      // 1. Если это функция — вызываем её и проверяем результат (рекурсивно)
      if (typeof ignoreItem === 'function') {
        return isTargetIgnored(ignoreItem(), target)
      }

      // 2. Если это массив — проверяем каждый элемент (рекурсивно)
      if (Array.isArray(ignoreItem)) {
        return ignoreItem.some(item => isTargetIgnored(item, target))
      }

      // 3. Если это DOM-элемент — проверяем contains
      if (ignoreItem instanceof HTMLElement) {
        return ignoreItem.contains(target)
      }

      return false
    }

    const handler = (event: MouseEvent) => {
      const target = event.target as Node

      // Если клик внутри el — игнорируем
      if (el.contains(target)) return

      // Проверяем ignore (передаем весь массив/функцию/элемент)
      if (options.ignore && isTargetIgnored(options.ignore, target)) {
        return
      }

      // Вызываем закрытие
      if (typeof options.onClose === 'function') {
        options.onClose()
      }
    }

    ;(el as any)._clickOutsideHandler = handler
    document.addEventListener('click', handler, true)
  },

  unmounted(el) {
    const handler = (el as any)._clickOutsideHandler
    if (handler) {
      document.removeEventListener('click', handler, true)
      delete (el as any)._clickOutsideHandler
    }
  }
}