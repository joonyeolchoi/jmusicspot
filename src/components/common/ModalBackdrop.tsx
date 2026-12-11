import type { ReactNode } from 'react';

interface ModalBackdropProps {
  isOpen: boolean;
  onClose: () => void;
  ariaLabel: string;
  children: ReactNode;
}

export function ModalBackdrop({
  isOpen,
  onClose,
  ariaLabel,
  children,
}: ModalBackdropProps) {
  return (
    <div
      className={`modal-backdrop ${isOpen ? 'open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      aria-hidden={!isOpen}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="modal-dialog">{children}</div>
    </div>
  );
}
