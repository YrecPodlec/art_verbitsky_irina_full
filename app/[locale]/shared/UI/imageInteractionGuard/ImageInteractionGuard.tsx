'use client';

import {useEffect} from 'react';

// Небольшое препятствие обычному сохранению: работает для всех изображений,
// включая лениво загруженные. Не блокирует выделение текста, Tab и клавиатуру.
// Это не DRM: скриншоты и загрузки через инструменты браузера остаются возможны.
export function ImageInteractionGuard() {
  useEffect(() => {
    const protect = (event: Event) => {
      if (!(event.target instanceof Element)) return;
      const element = event.target;
      if (element.closest('img, picture, [data-protected-image]') ||
        element.closest('a, button, figure')?.querySelector('img')) event.preventDefault();
    };
    document.addEventListener('contextmenu', protect, true);
    document.addEventListener('dragstart', protect, true);
    return () => {
      document.removeEventListener('contextmenu', protect, true);
      document.removeEventListener('dragstart', protect, true);
    };
  }, []);
  return null;
}
