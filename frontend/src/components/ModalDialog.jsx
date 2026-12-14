import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function ModalDialog({
  open,
  onClose,
  title,
  children,
  maxWidthClass = 'max-w-2xl',
  dark = false,
}) {
  const dialogRef = useRef(null);
  const titleId = useRef(`dialog-title-${Math.random().toString(36).slice(2, 8)}`).current;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    dialog.setAttribute('closedby', 'any');

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose?.();
    };

    let pressedOutside = false;
    const isOutside = (e) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    const onPointerDown = (e) => {
      pressedOutside = isOutside(e);
    };

    const onPointerUp = (e) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, [onClose]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={title ? titleId : undefined}
      aria-label={!title ? 'Dialog' : undefined}
      className={`w-full ${maxWidthClass} rounded-sm shadow-editorial overflow-hidden ${
        dark ? 'bg-espresso text-cream' : 'bg-cream text-espresso'
      }`}
    >
      <div
        className={`flex items-center justify-between px-6 py-4 border-b ${
          dark ? 'border-gold/25' : 'border-gold/30'
        }`}
      >
        {title ? (
          <h1 id={titleId} className="font-serif text-2xl font-semibold tracking-wide">
            {title}
          </h1>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close modal"
          className={`p-2 rounded-sm transition-colors ${
            dark
              ? 'text-cream/80 hover:text-gold hover:bg-white/5'
              : 'text-espresso/75 hover:text-espresso hover:bg-beige/60'
          }`}
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
      <div className="max-h-[78dvh] overflow-y-auto p-6">{children}</div>
    </dialog>
  );
}
