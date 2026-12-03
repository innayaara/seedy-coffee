import { useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { ImagePlus } from 'lucide-react';
import Button from '@/components/ui/Button';
import SmartImage from '@/components/ui/SmartImage';
import { toast } from '@/components/ui/toast.store';
import { getErrorMessage } from '@/lib/errorMessages';
import { uploadImage } from '../uploadImage';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 2 * 1024 * 1024; // samakan dengan UPLOAD_MAX_MB di backend

interface ImageFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
}

/**
 * Pilih gambar: unggah file (disimpan backend di /uploads) ATAU isi path manual,
 * mis. /images/menu/classic-latte.jpg untuk aset yang diletakkan di public/images/.
 */
export default function ImageField({ label, value, onChange, error, hint }: ImageFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const upload = useMutation({
    mutationFn: uploadImage,
    onSuccess: ({ url }) => {
      onChange(url);
      toast.success('Gambar terunggah');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type))
      return void toast.error('Format gambar harus JPG, PNG, atau WebP.');
    if (file.size > MAX_BYTES) return void toast.error('Ukuran gambar maksimal 2 MB.');
    upload.mutate(file);
  };

  return (
    <div className="space-y-1.5">
      <span className="text-sm font-medium">{label}</span>
      <div className="flex gap-3">
        <SmartImage
          src={value || null}
          alt="Pratinjau gambar"
          className="size-20 shrink-0 rounded-xl"
        />
        <div className="flex-1 space-y-2">
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              loading={upload.isPending}
              onClick={() => inputRef.current?.click()}
            >
              <ImagePlus className="size-3.5" /> Unggah gambar
            </Button>
            {value && (
              <Button variant="ghost" size="sm" onClick={() => onChange('')}>
                Hapus
              </Button>
            )}
            <input
              ref={inputRef}
              type="file"
              accept={ALLOWED_TYPES.join(',')}
              className="sr-only"
              aria-label={`Pilih berkas ${label}`}
              onChange={(e) => {
                handleFile(e.target.files?.[0]);
                e.target.value = ''; // izinkan memilih berkas yang sama lagi
              }}
            />
          </div>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="atau isi path, mis. /images/menu/nama-menu.jpg"
            aria-label={`Path ${label}`}
            className="field-input py-2 text-xs"
          />
        </div>
      </div>
      {hint && !error && <p className="text-xs text-cocoa">{hint}</p>}
      {error && (
        <p role="alert" className="text-xs text-red-800">
          {error}
        </p>
      )}
    </div>
  );
}
