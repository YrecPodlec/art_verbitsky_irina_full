'use client';

import {useEffect, useRef, useState, type RefObject} from 'react';

export type ReadingSection = {id: string; label: string};

// Прогресс обновляется напрямую через DOM ref (без перерендера React на каждый кадр скролла).
// Позиции секций пересчитываются только при resize/изменении высоты, а не на каждый пиксель прокрутки.
export function useReadingProgress(sections: ReadingSection[], fillRef?: RefObject<HTMLDivElement | null>) {
  const [state, setState] = useState({active: sections[0]?.id, showTop: false});
  const metricsRef = useRef<{max: number; threshold: number; tops: {id: string; top: number}[]}>({
    max: 0,
    threshold: 0,
    tops: [],
  });

  useEffect(() => {
    let frame = 0;
    const elements = sections.map(({id}) => ({id, el: document.getElementById(id)}));

    function updateMetrics() {
      const scrollY = window.scrollY;
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const threshold = window.innerHeight * 0.4;
      const tops = elements
        .filter((item): item is {id: string; el: HTMLElement} => item.el !== null)
        .map(({id, el}) => ({id, top: el.getBoundingClientRect().top + scrollY}));
      metricsRef.current = {max, threshold, tops};
    }

    function paint() {
      frame = 0;
      const scrollY = window.scrollY;
      const {max, threshold, tops} = metricsRef.current;
      const progress = max > 0 ? Math.max(0, Math.min(1, scrollY / max)) : 0;

      if (fillRef?.current) {
        fillRef.current.style.transform = `scaleY(${progress})`;
      }

      let active = sections[0]?.id;
      const cutoff = scrollY + threshold;
      for (const item of tops) {
        if (item.top < cutoff) active = item.id;
        else break;
      }

      const showTop = scrollY > 500;
      setState((previous) => (previous.active === active && previous.showTop === showTop ? previous : {active, showTop}));
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(paint);
    }

    function handleLayoutChange() {
      updateMetrics();
      schedule();
    }

    updateMetrics();
    schedule();
    window.addEventListener('scroll', schedule, {passive: true});
    window.addEventListener('resize', handleLayoutChange, {passive: true});

    // Высота меняется и без resize окна: например, после раскрытия этапа или загрузки шрифта.
    const observer = new ResizeObserver(handleLayoutChange);
    observer.observe(document.body);

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', handleLayoutChange);
      observer.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, [sections, fillRef]);

  return state;
}
