'use client';

import { type ReactNode, type Ref, useId, useImperativeHandle, useRef, useState } from 'react';
import { CloseIcon } from './icons';

export interface DemoHandle {
  open: () => void;
  close: () => void;
}

interface DemoDialogProps {
  ref: Ref<DemoHandle>;
  title: string;
  description: string;
  onClose?: () => void;
  /** Mounted only while the dialog is open, so demos cost nothing until used. */
  children: ReactNode;
}

/** Large modal shell shared by the hands-on project demos. */
export default function DemoDialog({ ref, title, description, onClose, children }: DemoDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const titleId = useId();

  useImperativeHandle(ref, () => ({
    open: () => {
      setIsOpen(true);
      dialogRef.current?.showModal();
    },
    close: () => dialogRef.current?.close(),
  }));

  return (
    <dialog
      ref={dialogRef}
      className="demo-dialog"
      aria-labelledby={titleId}
      onClose={() => {
        setIsOpen(false);
        onClose?.();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current?.close();
      }}
    >
      <div className="demo-body">
        <header className="flex items-start justify-between gap-4 px-5 py-4 sm:px-6" style={{ borderBottom: '1px solid var(--border)' }}>
          <div>
            <h3 id={titleId} className="display text-[1.6rem] sm:text-[1.9rem]">
              {title}
            </h3>
            <p className="muted mt-1 text-sm">{description}</p>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label={`Close ${title}`}
            className="icon-btn -mr-2"
          >
            <CloseIcon />
          </button>
        </header>
        {isOpen && children}
      </div>
    </dialog>
  );
}
