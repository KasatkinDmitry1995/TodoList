import type { Component } from 'vue'

export interface ActionItem {
  id: string;                // Уникальный ID (для :key)
  label: string;             // Текст для мобильного меню и title для десктопа
  icon: Component;           // Сама иконка (компонент)
  handler: () => void;       // Функция, которая вызывается при клике
  isDanger?: boolean;        // Флаг для красной кнопки (Удалить)
  showOnDesktop?: boolean;   // Показывать ли на десктопе (по умолчанию true)
}