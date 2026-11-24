import { categoryTabs, type CategoryFilter } from "@/data/pos";

interface CategoryTabsProps {
  activeCategory: CategoryFilter;
  onChange: (category: CategoryFilter) => void;
}

export default function CategoryTabs({ activeCategory, onChange }: CategoryTabsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {categoryTabs.map((category) => {
        const Icon = category.icon;
        const isActive = category.id === activeCategory;

        return (
          <button
            key={category.id}
            type="button"
            onClick={() => onChange(category.id)}
            aria-pressed={isActive}
            className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
              isActive
                ? "bg-blue-600 text-white shadow-sm shadow-blue-200"
                : "bg-slate-50 text-slate-600 hover:bg-slate-100"
            }`}
          >
            {Icon && <Icon className="h-4 w-4" strokeWidth={2} />}
            {category.label}
          </button>
        );
      })}
    </div>
  );
}
