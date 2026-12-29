/**
 * PhotoGallery — álbum de memórias do capítulo 3.
 *
 * Um cartão por slot de `photosConfig.timelineSlots` (resolvidos por
 * `resolveGallery`), cada um com PhotoFrame em lazy loading, tamanhos
 * variados (ciclo de variantes) e entrada progressiva escalonada.
 * Slots indisponíveis exibem o placeholder identificado do PhotoFrame.
 *
 * Requirements: 5.11
 */
import {
  AVAILABLE_IMAGE_FILES,
  photosConfig,
  resolveGallery,
} from "../config/photos";
import PhotoFrame from "./PhotoFrame";
import "./PhotoGallery.css";

/** Variantes de tamanho/proporção, repetidas em ciclo. */
const VARIANTS = [
  { size: "large", aspectRatio: "4/5" },
  { size: "small", aspectRatio: "1/1" },
  { size: "small", aspectRatio: "3/4" },
  { size: "large", aspectRatio: "4/3" },
] as const;

/** Atraso entre cartões na entrada progressiva (ms). */
const STAGGER_MS = 120;

export interface PhotoGalleryProps {
  /** Slots a exibir; padrão: `photosConfig.timelineSlots`. */
  slots?: string[];
  /** Arquivos declarados; padrão: `AVAILABLE_IMAGE_FILES`. */
  declaredFiles?: string[];
}

export default function PhotoGallery({
  slots = photosConfig.timelineSlots,
  declaredFiles = AVAILABLE_IMAGE_FILES,
}: PhotoGalleryProps) {
  const photos = resolveGallery(slots, declaredFiles);

  return (
    <ul className="photo-gallery" aria-label="Álbum de memórias">
      {photos.map((resolved, i) => {
        const variant = VARIANTS[i % VARIANTS.length];
        return (
          <li
            key={`${resolved.slot.slotId}-${i}`}
            className={`photo-gallery__card photo-gallery__card--${variant.size}`}
            data-testid="photo-gallery-card"
            data-slot={resolved.slot.slotId}
            style={{ animationDelay: `${i * STAGGER_MS}ms` }}
          >
            <PhotoFrame
              resolved={resolved}
              lazy
              aspectRatio={variant.aspectRatio}
            />
          </li>
        );
      })}
    </ul>
  );
}
