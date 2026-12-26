import { useEffect, useRef } from 'react';

interface FilmDialogProps {
  open: boolean;
  onClose: () => void;
}

export function FilmDialog({ open, onClose }: FilmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    else if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="lightbox-dialog film-dialog"
      aria-label="Zendia launch film"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      {open && (
        <div className="lightbox-figure">
          <div className="lightbox-bar">
            <p>Zendia launch film, 90 seconds. Music only, no speech.</p>
            <button type="button" className="lightbox-close" onClick={onClose}>
              Close
            </button>
          </div>
          <video
            src="/film/zendia-launch.mp4"
            poster="/film/zendia-launch.webp"
            width={1600}
            height={900}
            controls
            autoPlay
            playsInline
          />
        </div>
      )}
    </dialog>
  );
}
