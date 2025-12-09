import React from 'react';
import { Calendar } from 'lucide-react';

interface DateTimePickerProps {
  label: string;
  value?: string; // ISO string
  onChange: (isoDate: string) => void;
  required?: boolean;
}

export const DateTimePicker = ({ label, value, onChange, required }: DateTimePickerProps) => {
  // Convert ISO (UTC) to Local 'YYYY-MM-DDThh:mm' for input display
  const toLocalInputValue = (isoString?: string) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    // Adjust for timezone offset to display correct local time in input
    const offsetMs = date.getTimezoneOffset() * 60 * 1000;
    const localDate = new Date(date.getTime() - offsetMs);
    return localDate.toISOString().slice(0, 16);
  };

  // Convert Local Input 'YYYY-MM-DDThh:mm' to ISO (UTC) for storage
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const localValue = e.target.value;
    if (!localValue) return;
    const date = new Date(localValue);
    onChange(date.toISOString());
  };

  return (
    <div>
      <label className="block text-xs font-medium mb-1 text-gray-700 dark:text-gray-300">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative">
        <input
          type="datetime-local"
          required={required}
          value={toLocalInputValue(value)}
          onChange={handleChange}
          className="w-full p-2 pl-10 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all [color-scheme:light] dark:[color-scheme:dark]"
        />
        <Calendar size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
      </div>
    </div>
  );
};