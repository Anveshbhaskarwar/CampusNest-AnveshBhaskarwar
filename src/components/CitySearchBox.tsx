import React, { useState, useRef, useEffect, useMemo } from 'react';
import { MapPin, Search, X, Check, ChevronDown, Sparkles, Building2 } from 'lucide-react';
import { CITIES_LIST } from '../data/mockData';

export interface CityOption {
  id: string;
  name: string;
  count?: number;
  popularAreas?: string[];
  state?: string;
}

interface CitySearchBoxProps {
  selectedCity: string;
  onSelectCity: (city: string) => void;
  placeholder?: string;
  includeAllOption?: boolean;
  allowCustomCity?: boolean;
  variant?: 'navbar' | 'filter' | 'form';
  id?: string;
  className?: string;
  label?: string;
  required?: boolean;
}

export const CitySearchBox: React.FC<CitySearchBoxProps> = ({
  selectedCity,
  onSelectCity,
  placeholder = 'Search by city or student hub...',
  includeAllOption = true,
  allowCustomCity = true,
  variant = 'navbar',
  id = 'city-search-box',
  className = '',
  label,
  required = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Find currently selected city object if exists
  const currentCityObj = useMemo(() => {
    return CITIES_LIST.find((c) => c.id.toLowerCase() === selectedCity.toLowerCase() || c.name.toLowerCase() === selectedCity.toLowerCase());
  }, [selectedCity]);

  // Display label for selected city
  const displayLabel = useMemo(() => {
    if (selectedCity === 'all' || !selectedCity) {
      return includeAllOption ? 'All Cities' : 'Select City';
    }
    return currentCityObj ? currentCityObj.name : selectedCity;
  }, [selectedCity, currentCityObj, includeAllOption]);

  // Filtered cities based on search query
  const filteredCities = useMemo(() => {
    let list = includeAllOption ? CITIES_LIST : CITIES_LIST.filter((c) => c.id !== 'all');
    
    if (!searchQuery.trim()) {
      return list;
    }

    const q = searchQuery.toLowerCase().trim();
    return list.filter((city) => {
      const matchName = city.name.toLowerCase().includes(q) || city.id.toLowerCase().includes(q);
      const matchAreas = city.popularAreas?.some((area) => area.toLowerCase().includes(q));
      return matchName || matchAreas;
    });
  }, [searchQuery, includeAllOption]);

  // Check if search query matches an exact city already
  const exactMatchExists = useMemo(() => {
    if (!searchQuery.trim()) return false;
    const q = searchQuery.toLowerCase().trim();
    return CITIES_LIST.some((c) => c.name.toLowerCase() === q || c.id.toLowerCase() === q);
  }, [searchQuery]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Reset highlight index when query changes
  useEffect(() => {
    setHighlightedIndex(0);
  }, [searchQuery]);

  const handleSelect = (cityId: string) => {
    onSelectCity(cityId);
    setSearchQuery('');
    setIsOpen(false);
  };

  const handleCustomCitySelect = () => {
    if (searchQuery.trim()) {
      const cleanCity = searchQuery.trim();
      onSelectCity(cleanCity);
      setSearchQuery('');
      setIsOpen(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setIsOpen(true);
        e.preventDefault();
      }
      return;
    }

    const totalOptions = filteredCities.length + (allowCustomCity && searchQuery.trim() && !exactMatchExists ? 1 : 0);

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % Math.max(1, totalOptions));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + totalOptions) % Math.max(1, totalOptions));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (highlightedIndex < filteredCities.length) {
        handleSelect(filteredCities[highlightedIndex].id);
      } else if (allowCustomCity && searchQuery.trim() && !exactMatchExists) {
        handleCustomCitySelect();
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  // Popular student hub quick chips
  const popularHubs = useMemo(() => {
    return [
      { id: 'all', name: 'All' },
      { id: 'Delhi', name: 'Delhi' },
      { id: 'Bengaluru', name: 'Bengaluru' },
      { id: 'Pune', name: 'Pune' },
      { id: 'Mumbai', name: 'Mumbai' },
      { id: 'Kota', name: 'Kota' },
      { id: 'Hyderabad', name: 'Hyderabad' },
    ].filter(h => includeAllOption || h.id !== 'all');
  }, [includeAllOption]);

  return (
    <div ref={containerRef} className={`relative ${className}`} id={id}>
      {label && (
        <label className="block uppercase tracking-wider mb-1 text-[11px] text-slate-600 font-semibold">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}

      {/* Trigger / Input Display */}
      {variant === 'navbar' && (
        <button
          type="button"
          onClick={() => {
            setIsOpen(!isOpen);
            setTimeout(() => inputRef.current?.focus(), 50);
          }}
          className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200/80 text-slate-800 rounded-full px-3.5 py-1.5 border border-slate-200 transition-all text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer shadow-2xs"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
        >
          <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
          <span className="truncate max-w-[130px] sm:max-w-[170px]">{displayLabel}</span>
          <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isOpen ? 'rotate-180 text-blue-600' : ''}`} />
        </button>
      )}

      {variant === 'filter' && (
        <div
          onClick={() => {
            setIsOpen(true);
            setTimeout(() => inputRef.current?.focus(), 50);
          }}
          className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200/80 rounded-full px-3.5 py-2.5 border border-slate-200/80 text-xs font-semibold text-slate-800 cursor-pointer transition-all focus-within:ring-2 focus-within:ring-blue-500 shadow-2xs"
        >
          <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
          <span className="truncate flex-1 font-medium text-slate-900">{displayLabel}</span>
          <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      )}

      {variant === 'form' && (
        <div
          onClick={() => {
            setIsOpen(true);
            setTimeout(() => inputRef.current?.focus(), 50);
          }}
          className="w-full flex items-center justify-between p-2.5 bg-slate-50 hover:bg-slate-100/70 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 cursor-pointer transition-all focus-within:ring-2 focus-within:ring-blue-500"
        >
          <div className="flex items-center gap-2 truncate">
            <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
            <span className="truncate font-semibold text-slate-900">
              {displayLabel || 'Search or select city...'}
            </span>
          </div>
          <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      )}

      {/* DROPDOWN SEARCH POPUP */}
      {isOpen && (
        <div className="absolute top-full left-0 mt-1.5 w-80 sm:w-96 bg-white rounded-xl border border-slate-200 shadow-xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          
          {/* Search Box Header with Live Input */}
          <div className="p-2.5 border-b border-slate-100 bg-slate-50/70">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                autoFocus
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Quick Popular City Chips */}
            <div className="flex items-center gap-1.5 mt-2 overflow-x-auto pb-0.5 scrollbar-none">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-0.5">
                Popular:
              </span>
              {popularHubs.map((h) => {
                const isSelected = selectedCity.toLowerCase() === h.id.toLowerCase();
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => handleSelect(h.id)}
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-blue-600 text-white font-bold'
                        : 'bg-white hover:bg-slate-200 text-slate-700 border border-slate-200'
                    }`}
                  >
                    {h.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cities List */}
          <div className="max-h-64 overflow-y-auto p-1.5 space-y-0.5">
            {filteredCities.length === 0 && !searchQuery.trim() && (
              <div className="p-4 text-center text-xs text-slate-500">
                No cities found.
              </div>
            )}

            {filteredCities.map((city, idx) => {
              const isSelected = selectedCity.toLowerCase() === city.id.toLowerCase();
              const isHighlighted = idx === highlightedIndex;

              return (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => handleSelect(city.id)}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  className={`w-full text-left px-3 py-2 rounded-lg flex items-start justify-between gap-2 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50 text-blue-900 font-semibold'
                      : isHighlighted
                      ? 'bg-slate-100 text-slate-900'
                      : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <MapPin className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-blue-600' : 'text-slate-400'}`} />
                      <span className="text-xs font-bold text-slate-900 truncate">
                        {city.name}
                      </span>
                      {city.count !== undefined && city.count > 0 && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 border border-slate-200">
                          {city.count} {city.count === 1 ? 'stay' : 'stays'}
                        </span>
                      )}
                    </div>
                    {city.popularAreas && city.popularAreas.length > 0 && (
                      <p className="text-[10px] text-slate-500 font-normal truncate mt-0.5 pl-5">
                        {city.popularAreas.join(', ')}
                      </p>
                    )}
                  </div>

                  {isSelected && (
                    <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}

            {/* Custom City Option if user typed a city that is not in the list */}
            {allowCustomCity && searchQuery.trim() && !exactMatchExists && (
              <button
                type="button"
                onClick={handleCustomCitySelect}
                onMouseEnter={() => setHighlightedIndex(filteredCities.length)}
                className={`w-full text-left px-3 py-2 rounded-lg flex items-center justify-between gap-2 border border-dashed border-blue-200 transition-colors cursor-pointer ${
                  highlightedIndex === filteredCities.length
                    ? 'bg-blue-50 text-blue-900'
                    : 'bg-blue-50/40 text-blue-800 hover:bg-blue-50'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span className="text-xs font-semibold truncate">
                    Search or use &quot;<strong className="text-blue-700">{searchQuery.trim()}</strong>&quot;
                  </span>
                </div>
                <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 bg-blue-600 text-white rounded shrink-0">
                  Select
                </span>
              </button>
            )}
          </div>

          {/* Footer note */}
          <div className="px-3 py-1.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-medium">
            <span>Type city, campus, or hub name</span>
            <span>Esc to close</span>
          </div>
        </div>
      )}
    </div>
  );
};
