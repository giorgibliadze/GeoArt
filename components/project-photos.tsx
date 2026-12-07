'use client';
import Image from 'next/image';
import {getDictionary} from '@/lib/i18n';
import {useLocale} from './locale-provider';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Expand, X } from 'lucide-react';
import type { ProjectImage } from '@/lib/projects';

export function ProjectPhotos({ title, photos }: { title: string; photos: ProjectImage[] }) {
  const d=getDictionary(useLocale());
  const [index, setIndex] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const isOpen = index !== null;
  useEffect(() => {
    if (!isOpen) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.current?.showModal();
    return () => { document.body.style.overflow = overflow; };
  }, [isOpen]);
  function move(direction: number) { setIndex(current => current === null ? null : (current + direction + photos.length) % photos.length); }
  function close() { dialog.current?.close(); }
  function photoButton(photo: ProjectImage, position: number) {
    return <button key={`${photo.src}-${position}`} type="button" className={position === 0 ? 'project-cover' : 'project-photo'} aria-haspopup="dialog" aria-label={`${d.enlarge}: ${photo.alt}`} onClick={event => { trigger.current = event.currentTarget; setIndex(position); }}>
      <Image src={photo.src} alt={photo.alt} fill priority={position === 0} sizes={position === 0 ? '(max-width: 760px) 100vw, 90vw' : '(max-width: 760px) 90vw, (max-width: 1100px) 45vw, 30vw'}/><span className="gallery-expand"><Expand size={19}/></span>
    </button>;
  }
  const activePhoto = index === null ? null : photos[index];
  return <>
    {photos[0] && photoButton(photos[0], 0)}
    {photos.length > 1 && <section className="project-additional" aria-labelledby="project-photos-heading"><h2 id="project-photos-heading">{d.projectPhotos}</h2><div className="gallery-grid">{photos.slice(1).map((photo, offset) => photoButton(photo, offset + 1))}</div></section>}
    <dialog ref={dialog} className="gallery-dialog" aria-label={title} onCancel={event => { event.preventDefault(); close(); }} onClose={() => { setIndex(null); trigger.current?.focus({ preventScroll: true }); }} onKeyDown={event => {
      if (event.key === 'Tab') {
        const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button, a[href]'));
        const first = buttons[0], last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); move(event.key === 'ArrowLeft' ? -1 : 1); }
    }}>
      <div className="gallery-dialog-top"><span>{title}</span><button type="button" aria-label={d.closePhotos} onClick={close}><X/></button></div>
      {activePhoto && <figure><div className="gallery-full-image"><Image src={activePhoto.src} alt={activePhoto.alt} fill sizes="(max-width: 760px) 95vw, 85vw"/></div><figcaption>{activePhoto.alt}</figcaption><a className="photo-original" href={activePhoto.src} target="_blank" rel="noopener noreferrer">{d.originalPhoto} ↗</a></figure>}
      {photos.length > 1 && <div className="gallery-photo-controls"><button type="button" aria-label={d.previousPhoto} onClick={() => move(-1)}><ArrowLeft/></button><span role="status" aria-live="polite">{(index ?? 0) + 1} / {photos.length}</span><button type="button" aria-label={d.nextPhoto} onClick={() => move(1)}><ArrowRight/></button></div>}
    </dialog>
  </>;
}
