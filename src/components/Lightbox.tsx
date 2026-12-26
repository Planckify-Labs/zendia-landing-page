import { useEffect, useRef } from 'react';

interface LightboxProps {
  image: { src: string; alt: string } | null;
  onClose: () => void;
}

export function Lightbox({ image, onClose }: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (image && !d.open) {
      d.showModal();
    } else if (!image && d.open) {
      d.close();
    }
  }, [image]);

  return (
    <dialog
      ref={dialogRef}
      className="lightbox-dialog"
      aria-label={image?.alt ?? 'Screenshot preview'}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      {image && (
        <figure className="lightbox-figure">
          <div className="lightbox-bar">
            <figcaption>{image.alt}</figcaption>
            <button type="button" className="lightbox-close" onClick={onClose} aria-label="Close image preview">
              Close
            </button>
          </div>
          <div className="lightbox-scroll">
            <img src={image.src} alt={image.alt} />
          </div>
        </figure>
      )}
    </dialog>
  );
}
