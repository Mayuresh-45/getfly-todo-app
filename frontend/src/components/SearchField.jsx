import { Search, X } from 'lucide-react';
import IconButton from './ui/IconButton.jsx';
import { controlClass } from './ui/fieldStyles.js';

export default function SearchField({ value, onChange, placeholder = 'Search tasks…' }) {
  return (
    <div className="relative w-full sm:w-[264px]">
      <Search
        size={15}
        className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search tasks"
        className={controlClass({ className: 'pl-8 pr-8' })}
      />
      {value ? (
        <IconButton
          label="Clear search"
          size="sm"
          onClick={() => onChange('')}
          className="absolute right-1 top-1/2 -translate-y-1/2"
        >
          <X size={14} />
        </IconButton>
      ) : null}
    </div>
  );
}
