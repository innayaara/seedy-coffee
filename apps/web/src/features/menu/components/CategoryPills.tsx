import { useCategories } from '../hooks';

interface CategoryPillsProps {
  value: number | undefined;
  onChange: (categoryId: number | undefined) => void;
}

/** Filter kategori berbentuk pil. Kategori diambil dari API, bukan ditulis tetap di kode. */
export default function CategoryPills({ value, onChange }: CategoryPillsProps) {
  const { data: categories } = useCategories();

  const pill = (active: boolean) =>
    `rounded-full px-4 py-2 text-[0.68rem] font-medium tracking-[0.12em] uppercase transition-colors ${
      active ? 'bg-espresso text-cream' : 'bg-sand text-espresso hover:bg-sand-deep'
    }`;

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter kategori">
      <button
        type="button"
        aria-pressed={value === undefined}
        className={pill(value === undefined)}
        onClick={() => onChange(undefined)}
      >
        Semua
      </button>
      {categories?.map((category) => (
        <button
          key={category.id}
          type="button"
          aria-pressed={value === category.id}
          className={pill(value === category.id)}
          onClick={() => onChange(category.id)}
        >
          {category.name}
        </button>
      ))}
    </div>
  );
}
