import { FormEvent, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { EventSearchFilters } from '../../domain/types/event';

export interface SearchFilterBarProps {
  onSearch: (filters: EventSearchFilters) => void;
  onReset?: () => void;
}

const INITIAL_FILTERS: EventSearchFilters = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

const INPUT_CLASS =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white';

const LABEL_CLASS =
  'mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400';

/**
 * Responsive multi-criteria filter bar for searching events.
 */
export function SearchFilterBar({ onSearch, onReset }: SearchFilterBarProps) {
  const [filters, setFilters] = useState<EventSearchFilters>(INITIAL_FILTERS);

  const updateField = (field: keyof EventSearchFilters, value: string) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearch(filters);
  };

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    onReset?.();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="filter-name" className={LABEL_CLASS}>
            Event Name
          </label>
          <input
            id="filter-name"
            type="text"
            value={filters.name || ''}
            onChange={(e) => updateField('name', e.target.value)}
            placeholder="Search by title..."
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="filter-venue" className={LABEL_CLASS}>
            Venue
          </label>
          <input
            id="filter-venue"
            type="text"
            value={filters.venue || ''}
            onChange={(e) => updateField('venue', e.target.value)}
            placeholder="Search by venue..."
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="filter-category" className={LABEL_CLASS}>
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category || ''}
            onChange={(e) => updateField('category', e.target.value)}
            className={INPUT_CLASS}
          >
            <option value="">All Categories</option>
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
            <option value="comedy">Comedy</option>
            <option value="workshop">Workshop</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="filter-min-price" className={LABEL_CLASS}>
              Min Price ($)
            </label>
            <input
              id="filter-min-price"
              type="number"
              min="0"
              step="0.01"
              value={filters.minPrice || ''}
              onChange={(e) => updateField('minPrice', e.target.value)}
              placeholder="0"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="filter-max-price" className={LABEL_CLASS}>
              Max Price ($)
            </label>
            <input
              id="filter-max-price"
              type="number"
              min="0"
              step="0.01"
              value={filters.maxPrice || ''}
              onChange={(e) => updateField('maxPrice', e.target.value)}
              placeholder="500"
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label htmlFor="filter-start-date" className={LABEL_CLASS}>
            Start Date
          </label>
          <input
            id="filter-start-date"
            type="date"
            value={filters.startDate || ''}
            onChange={(e) => updateField('startDate', e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="filter-end-date" className={LABEL_CLASS}>
            End Date
          </label>
          <input
            id="filter-end-date"
            type="date"
            value={filters.endDate || ''}
            onChange={(e) => updateField('endDate', e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="flex items-end gap-2 sm:col-span-2">
          <button
            type="submit"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
          >
            <Search className="h-4 w-4" />
            Search Events
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </button>
        </div>
      </div>
    </form>
  );
}
