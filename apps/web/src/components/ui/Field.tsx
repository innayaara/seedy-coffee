import type { ReactNode } from 'react';

interface FieldProps {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}

/** Label + kontrol form + pesan error yang konsisten. */
export default function Field({ label, error, hint, children }: FieldProps) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium">{label}</span>
      {children}
      {hint && !error && <span className="block text-xs text-cocoa">{hint}</span>}
      {error && (
        <span role="alert" className="block text-xs text-red-800">
          {error}
        </span>
      )}
    </label>
  );
}
