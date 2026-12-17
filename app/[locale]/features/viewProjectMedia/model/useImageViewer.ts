'use client';

import {useEffect, useRef, useState, type PointerEvent} from 'react';
import {nextImageIndex} from './imageNavigation';

// ref обращается к нативному dialog: браузер сам удерживает фокус и обрабатывает Escape.
// В state — только выбранный кадр, а не копия массива изображений.
export function useImageViewer(length: number) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const touchStart = useRef<{x: number; y: number} | null>(null);
  const isOpen = activeIndex !== null;
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {document.body.style.overflow = previous;};
  }, [isOpen]);
  function open(index: number) { setActiveIndex(index); dialogRef.current?.showModal(); }
  function close() { dialogRef.current?.close(); }
  function move(delta: number) { setActiveIndex((current) => nextImageIndex(current ?? 0, delta, length)); }
  // Горизонтальный жест листает кадры; вертикальная прокрутка остаётся нативной.
  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (event.target instanceof Element && event.target.closest('button')) return;
    if (event.pointerType === 'touch') {
      touchStart.current = {x: event.clientX, y: event.clientY};
      event.currentTarget.setPointerCapture(event.pointerId);
    }
  }
  function onPointerUp(event: PointerEvent<HTMLElement>) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.25 && length > 1) move(dx < 0 ? 1 : -1);
  }
  return {dialogRef, activeIndex, open, close, move, select: setActiveIndex, onClose: () => setActiveIndex(null),
    onPointerDown, onPointerUp, onPointerCancel: () => {touchStart.current = null;}};
}
