import { useEffect, useRef } from 'react';
import { AlertTriangle } from 'lucide-react';
import './DeleteModal.css';

export default function DeleteModal({ isOpen, hotelTitle, isDeleting, onCancel, onConfirm }) {
  const dialogRef = useRef(null);
  const cancelBtnRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
      cancelBtnRef.current?.focus();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleCancel = (e) => {
    e.preventDefault();
    if (!isDeleting) onCancel();
  };

  const handleBackdropClick = (e) => {
    const dialog = dialogRef.current;
    if (!dialog || isDeleting) return;
    const rect = dialog.getBoundingClientRect();
    const clickedOutside =
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom;
    if (clickedOutside) {
      onCancel();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="delete-dialog"
      aria-labelledby="delete-modal-title"
      onCancel={handleCancel}
      onClick={handleBackdropClick}
    >
      <div className="delete-dialog-body">
        <div className="delete-dialog-icon" aria-hidden="true">
          <AlertTriangle size={24} />
        </div>
        <h1 id="delete-modal-title" className="delete-dialog-title">
          Are you sure you want to delete this hotel?
        </h1>
        <p className="delete-dialog-desc">
          {hotelTitle ? (
            <>
              You are about to permanently remove <strong>{hotelTitle}</strong> from Hotel Finder. This action cannot be undone.
            </>
          ) : (
            'This action will permanently remove this hotel record and cannot be undone.'
          )}
        </p>
        <div className="delete-dialog-actions">
          <button
            ref={cancelBtnRef}
            type="button"
            className="btn btn-outline"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : <strong>Delete</strong>}
          </button>
        </div>
      </div>
    </dialog>
  );
}
