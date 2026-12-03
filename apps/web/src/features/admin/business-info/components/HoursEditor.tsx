import Button from '@/components/ui/Button';
import Switch from '@/components/ui/Switch';
import { BUSINESS_TZ_LABEL, DAY_LABEL } from '@/lib/businessHours';
import type { DayKey } from '@/lib/businessHours';
import type { HoursRow } from '../hours';

interface HoursEditorProps {
  value: HoursRow[];
  onChange: (rows: HoursRow[]) => void;
  error?: string;
}

export default function HoursEditor({ value, onChange, error }: HoursEditorProps) {
  const patch = (day: DayKey, changes: Partial<HoursRow>) =>
    onChange(value.map((row) => (row.day === day ? { ...row, ...changes } : row)));

  const copyFirstToAll = () => {
    const first = value[0];
    onChange(
      value.map((row) => ({
        ...row,
        isClosed: first.isClosed,
        open: first.open,
        close: first.close,
      })),
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Jam operasional ({BUSINESS_TZ_LABEL})</span>
        <Button variant="ghost" size="sm" onClick={copyFirstToAll}>
          Samakan semua hari dengan Senin
        </Button>
      </div>
      <ul className="divide-y divide-line rounded-xl border border-line bg-foam">
        {value.map((row) => (
          <li key={row.day} className="flex flex-wrap items-center gap-3 px-3 py-2.5">
            <span className="w-20 text-sm font-medium">{DAY_LABEL[row.day]}</span>
            <input
              type="time"
              value={row.open}
              disabled={row.isClosed}
              onChange={(e) => patch(row.day, { open: e.target.value })}
              aria-label={`Jam buka ${DAY_LABEL[row.day]}`}
              className="field-input w-32 py-1.5"
            />
            <span className="text-cocoa">–</span>
            <input
              type="time"
              value={row.close}
              disabled={row.isClosed}
              onChange={(e) => patch(row.day, { close: e.target.value })}
              aria-label={`Jam tutup ${DAY_LABEL[row.day]}`}
              className="field-input w-32 py-1.5"
            />
            <span className="ml-auto flex items-center gap-2 text-xs text-cocoa">
              Libur
              <Switch
                checked={row.isClosed}
                label={`${DAY_LABEL[row.day]} libur`}
                onChange={(isClosed) => patch(row.day, { isClosed })}
              />
            </span>
          </li>
        ))}
      </ul>
      {error && (
        <p role="alert" className="text-xs text-red-800">
          {error}
        </p>
      )}
    </div>
  );
}
