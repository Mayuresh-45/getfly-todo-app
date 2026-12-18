import { useEffect, useRef } from 'react';
import Modal from './Modal.jsx';
import Button from './ui/Button.jsx';

/**
 * ConfirmDialog — a focused, accessible confirmation for destructive actions.
 *
 * Builds on Modal, so Escape and a backdrop click both cancel. Focus lands on
 * the safe action (Cancel) when the dialog opens, so a stray Enter never
 * triggers the destructive path.
 *
 * @param {boolean} open
 * @param {string}  title
 * @param {string}  [description]
 * @param {string}  [confirmLabel]
 * @param {string}  [cancelLabel]
 * @param {() => void} onConfirm
 * @param {() => void} onCancel
 * @param {boolean} [busy]  Disables both actions while the work is in flight.
 */
export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  busy = false,
}) {
  const cancelRef = useRef(null);

  useEffect(() => {
    if (open) cancelRef.current?.focus();
  }, [open]);

  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      description={description}
      footer={
        <>
          <Button ref={cancelRef} variant="secondary" onClick={onCancel} disabled={busy}>
            {cancelLabel}
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={busy}>
            {confirmLabel}
          </Button>
        </>
      }
    />
  );
}
