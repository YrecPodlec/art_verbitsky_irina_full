'use client';

import Image from 'next/image';
import {useId} from 'react';
import type messages from '@/messages/en.json';
import type {LocalizedProjectMedia} from '@/app/[locale]/entities/project';
import {IconButton} from '@/app/[locale]/shared/UI/iconButton/IconButton';
import {useImageViewer} from '../model/useImageViewer';
import {galleryImageSizes, type MediaLayout} from '../model/galleryPresentation';
import styles from './ProjectMediaGallery.module.scss';

type Props = {images: LocalizedProjectMedia[]; copy: typeof messages.projectCase.viewer; title: string; layout?: MediaLayout};

// Одна feature подходит для всех блоков: сервер передаёт назначенные им mediaIds.
// Изображения сетки загружаются лениво, увеличенная версия — только после открытия.
export function ProjectMediaGallery({images, copy, title, layout = 'grid'}: Props) {
  const {dialogRef, activeIndex, open, close, move, select, onClose, onPointerDown, onPointerUp, onPointerCancel} = useImageViewer(images.length);
  const id = useId();
  const selected = activeIndex === null ? null : images[activeIndex];
  return <>
    {/* Колонки masonry укладывает CSS: не нужны ResizeObserver, измерения и лишние перерендеры. */}
    <div className={layout === 'masonry' ? styles.masonry : styles.grid} data-layout={layout} role="group" aria-label={title}>
      {images.map((image, index) => <figure className={styles.figure} key={image.id}>
        <button type="button" className={styles.open} data-protected-image="true" onClick={() => open(index)} aria-label={`${copy.open}: ${image.alt}`} aria-haspopup="dialog">
          <Image src={image.url} alt={image.alt} width={image.width} height={image.height} sizes={galleryImageSizes(layout, index)} quality={index === 0 ? 90 : 80} draggable={false} className={styles.image} />
          <span className={styles.overlay} aria-hidden="true">
            <span className={styles.number}>{String(index + 1).padStart(2, '0')}</span>
            <span className={styles.imageTitle}>{image.caption || image.alt}</span>
            <span className={styles.expand}>↗</span>
          </span>
        </button>
        {image.caption && <figcaption>{image.caption}</figcaption>}
      </figure>)}
    </div>
    <dialog ref={dialogRef} className={styles.dialog} aria-labelledby={id} onClose={onClose} onClick={(e) => {if (e.target === e.currentTarget) close();}} onKeyDown={(e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {e.preventDefault(); move(e.key === 'ArrowRight' ? 1 : -1);}
    }}>
      <div className={styles.viewer}>
        <header className={styles.viewerHeader}>
          <h2 id={id}>{title}</h2>
          <IconButton label={copy.close} onClick={close}>×</IconButton>
        </header>
        {selected && <>
          <div className={styles.stage} data-protected-image="true" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={onPointerCancel}>
            {images.length > 1 && <IconButton className={styles.previous} label={copy.previous} onClick={() => move(-1)}>←</IconButton>}
            {/* Крупное web-превью: ссылка на оригинал и исходный файл в браузер не передаются. */}
            <Image key={selected.id} src={selected.url} alt={selected.alt} fill sizes="(max-width: 100rem) 96vw, 100rem" quality={90} draggable={false} loading="eager" fetchPriority="high" className={styles.fullImage} />
            {images.length > 1 && <IconButton className={styles.next} label={copy.next} onClick={() => move(1)}>→</IconButton>}
          </div>
          <p className={styles.caption} aria-live="polite">{(activeIndex ?? 0) + 1} / {images.length} · {selected.caption || selected.alt}</p>
          {images.length > 1 && <div className={styles.thumbs} role="group" aria-label={copy.thumbnails}>
            {images.map((image, index) => <button key={image.id} type="button" data-protected-image="true" aria-label={`${copy.select} ${index + 1}`} aria-pressed={index === activeIndex} onClick={() => select(index)}><Image src={image.url} alt="" width={96} height={64} sizes="96px" quality={75} loading="lazy" draggable={false} /></button>)}
          </div>}
        </>}
      </div>
    </dialog>
  </>;
}
