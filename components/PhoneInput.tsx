
import React, { useState, useEffect, useRef } from 'react';
import { Search, ChevronDown } from 'lucide-react';
import { countries, Country } from '../utils/countries';

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}

export const PhoneInput = ({ value, onChange, label }: PhoneInputProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<Country>(countries.find(c => c.code === 'US') || countries[0]);
  const [phoneNumber, setPhoneNumber] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Parse initial value
  useEffect(() => {
    if (value) {
      // Try to find the country code in the value
      // Sort countries by dial_code length desc to match +971 before +9 (if existed)
      const sortedCountries = [...countries].sort((a, b) => b.dial_code.length - a.dial_code.length);
      const match = sortedCountries.find(c => value.startsWith(c.dial_code));
      
      if (match) {
        setSelectedCountry(match);
        setPhoneNumber(value.slice(match.dial_code.length));
      } else {
        setPhoneNumber(value);
      }
    } else {
      setPhoneNumber('');
    }
  }, [value]);

  // Handle outside click to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Auto focus search when opened
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  const handleCountrySelect = (country: Country) => {
    setSelectedCountry(country);
    setIsOpen(false);
    setSearchTerm('');
    onChange(`${country.dial_code}${phoneNumber}`);
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, ''); // Numeric only
    setPhoneNumber(val);
    onChange(`${selectedCountry.dial_code}${val}`);
  };

  const filteredCountries = countries.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.dial_code.includes(searchTerm) ||
    c.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="relative">
      {label && <label className="block text-sm font-medium mb-1 dark:text-gray-300">{label}</label>}
      <div className="flex gap-2">
        {/* Country Selector Button */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex-shrink-0 flex items-center justify-between gap-1 px-3 py-3 border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors w-24 md:w-28"
        >
          <span className="text-xl leading-none">{selectedCountry.flag}</span>
          <span className="text-sm text-gray-700 dark:text-gray-300">{selectedCountry.dial_code}</span>
          <ChevronDown size={14} className="text-gray-400" />
        </button>

        {/* Number Input */}
        <input
          type="tel"
          value={phoneNumber}
          onChange={handlePhoneChange}
          placeholder="Phone Number"
          className="w-full p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
        />
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div 
          ref={dropdownRef}
          className="absolute z-50 top-full mt-1 left-0 w-72 max-h-80 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl overflow-hidden flex flex-col"
        >
          {/* Search Box */}
          <div className="p-2 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 sticky top-0">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search country..."
                className="w-full pl-9 pr-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:border-primary-500"
              />
            </div>
          </div>

          {/* List */}
          <div className="overflow-y-auto flex-1">
            {filteredCountries.length === 0 ? (
               <div className="p-4 text-center text-sm text-gray-500">No countries found</div>
            ) : (
              filteredCountries.map((country) => (
                <button
                  key={country.code}
                  type="button"
                  onClick={() => handleCountrySelect(country)}
                  className={`w-full text-left px-4 py-2 text-sm flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${selectedCountry.code === country.code ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600' : 'text-gray-700 dark:text-gray-200'}`}
                >
                  <span className="text-xl">{country.flag}</span>
                  <span className="flex-1 truncate">{country.name}</span>
                  <span className="text-gray-400 text-xs">{country.dial_code}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
