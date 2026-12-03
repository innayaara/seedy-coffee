import { useState } from 'react';
import { Coffee } from 'lucide-react';

interface SmartImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  /** Teks kecil di placeholder, mis. nama berkas yang diharapkan. */
  placeholderLabel?: string;
  loading?: 'lazy' | 'eager';
}

/**
 * Gambar dengan placeholder netral. Placeholder tampil jika `src` kosong atau berkas gagal dimuat
 * (mis. aset belum diletakkan di public/images/), sehingga layout tidak pernah rusak.
 */
export default function SmartImage({
  src,
  alt,
  className = '',
  placeholderLabel,
  loading = 'lazy',
}: SmartImageProps) {
  // Simpan src yang gagal; ganti src otomatis mengulang percobaan tanpa effect.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src) && failedSrc !== src;

  if (showImage) {
    return (
      <img
        src={src!}
        alt={alt}
        loading={loading}
        onError={() => setFailedSrc(src!)}
        className={`object-cover ${className}`}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-sand to-sand-deep text-cocoa/70 ${className}`}
    >
      <Coffee className="size-8" strokeWidth={1.25} aria-hidden="true" />
      {placeholderLabel && (
        <span className="px-3 text-center text-[0.65rem] tracking-wide">{placeholderLabel}</span>
      )}
    </div>
  );
}
