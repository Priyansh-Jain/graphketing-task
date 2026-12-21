import { Search } from 'lucide-react';
import { useState } from 'react';
import { useDebouncedCallback } from '@/hooks/useDebouncedCallback';

const DEBOUNCE_MS = 400;

/**
 * A search input that reports what was typed only after the person pauses
 * for 400 ms, so a request is not sent on every keystroke.
 *
 * @param {{ value: string, onSearch: (text: string) => void, label: string, placeholder?: string }} props
 */
export function SearchBox({ value, onSearch, label, placeholder }) {
  const [text, setText] = useState(value);
  const debouncedSearch = useDebouncedCallback(onSearch, DEBOUNCE_MS);

  // `text` runs ahead of `value` while the person types. When `value` changes
  // from outside (back button, "Clear filters"), the input follows it.
  const [lastValue, setLastValue] = useState(value);
  if (value !== lastValue) {
    setLastValue(value);
    setText(value);
  }

  const handleChange = (event) => {
    setText(event.target.value);
    debouncedSearch(event.target.value.trim());
  };

  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
        aria-hidden="true"
      />
      <input
        type="search"
        value={text}
        onChange={handleChange}
        aria-label={label}
        placeholder={placeholder}
        className="block h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm placeholder:text-slate-500"
      />
    </div>
  );
}
