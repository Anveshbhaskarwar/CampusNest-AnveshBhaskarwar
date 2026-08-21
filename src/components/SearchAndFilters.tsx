import React, { useState } from 'react';
import { Search, SlidersHorizontal, UtensilsCrossed, Clock, ShieldCheck, Check, X, Building2, Users, Sparkles, MapPin } from 'lucide-react';
import { FilterState, PropertyType, GenderSuitability, RoomSharing } from '../types';
import { AMENITIES_LIST } from '../data/mockData';
import { CitySearchBox } from './CitySearchBox';

interface SearchAndFiltersProps {
  filters: FilterState;
  onFilterChange: React.Dispatch<React.SetStateAction<FilterState>>;
  totalResults: number;
}

export const SearchAndFilters: React.FC<SearchAndFiltersProps> = ({
  filters,
  onFilterChange,
  totalResults,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleResetFilters = () => {
    onFilterChange({
      city: filters.city,
      searchQuery: '',
      propertyType: 'all',
      gender: 'all',
      roomSharing: 'all',
      minPrice: 0,
      maxPrice: 30000,
      mealIncluded: 'all',
      acRequired: false,
      wifiRequired: false,
      curfewFlexible: false,
      selectedAmenities: [],
      sortBy: 'recommended',
    });
  };

  const activeFiltersCount =
    (filters.propertyType !== 'all' ? 1 : 0) +
    (filters.gender !== 'all' ? 1 : 0) +
    (filters.roomSharing !== 'all' ? 1 : 0) +
    (filters.mealIncluded !== 'all' ? 1 : 0) +
    (filters.acRequired ? 1 : 0) +
    (filters.wifiRequired ? 1 : 0) +
    (filters.curfewFlexible ? 1 : 0) +
    filters.selectedAmenities.length +
    (filters.maxPrice < 30000 ? 1 : 0);

  const toggleAmenity = (amenityId: string) => {
    const exists = filters.selectedAmenities.includes(amenityId);
    const updated = exists
      ? filters.selectedAmenities.filter((id) => id !== amenityId)
      : [...filters.selectedAmenities, amenityId];
    onFilterChange((prev) => ({ ...prev, selectedAmenities: updated }));
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4">
      {/* Top Search & Quick Action Bar */}
      <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        
        {/* Search Bar with City Search Box & College/Area Search */}
        <div className="flex flex-col sm:flex-row gap-2 flex-1 items-stretch">
          {/* City Search Box */}
          <div className="shrink-0 sm:w-56">
            <CitySearchBox
              selectedCity={filters.city}
              onSelectCity={(newCity) => onFilterChange((prev) => ({ ...prev, city: newCity }))}
              includeAllOption={true}
              allowCustomCity={true}
              variant="filter"
              placeholder="Search or pick city..."
              id="filter-city-search-box"
            />
          </div>

          {/* Search by College, Landmark, or Area */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filters.searchQuery}
              onChange={(e) => onFilterChange((prev) => ({ ...prev, searchQuery: e.target.value }))}
              placeholder="Search college (DU, Christ, IIT, Symbiosis), area or stay..."
              className="w-full pl-10 pr-9 py-2.5 bg-slate-100 border border-transparent hover:border-slate-200 focus:border-blue-500 rounded-full text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
            />
            {filters.searchQuery && (
              <button
                onClick={() => onFilterChange((prev) => ({ ...prev, searchQuery: '' }))}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Quick Filter Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
          {/* Meal Included */}
          <button
            onClick={() =>
              onFilterChange((prev) => ({
                ...prev,
                mealIncluded: prev.mealIncluded === 'yes' ? 'all' : 'yes',
              }))
            }
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors border cursor-pointer ${
              filters.mealIncluded === 'yes'
                ? 'bg-blue-50 border-blue-200 text-blue-700'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <UtensilsCrossed className="w-3.5 h-3.5 text-blue-600" />
            <span>Meals Included</span>
            {filters.mealIncluded === 'yes' && <Check className="w-3 h-3 text-blue-700" />}
          </button>

          {/* Flexible Curfew */}
          <button
            onClick={() =>
              onFilterChange((prev) => ({
                ...prev,
                curfewFlexible: !prev.curfewFlexible,
              }))
            }
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors border cursor-pointer ${
              filters.curfewFlexible
                ? 'bg-blue-50 border-blue-200 text-blue-700'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-blue-600" />
            <span>No Strict Curfew</span>
            {filters.curfewFlexible && <Check className="w-3 h-3 text-blue-700" />}
          </button>

          {/* AC Required */}
          <button
            onClick={() =>
              onFilterChange((prev) => ({
                ...prev,
                acRequired: !prev.acRequired,
              }))
            }
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors border cursor-pointer ${
              filters.acRequired
                ? 'bg-blue-50 border-blue-200 text-blue-700'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span>AC Room</span>
            {filters.acRequired && <Check className="w-3 h-3 text-blue-700" />}
          </button>

          {/* Advanced Filters Toggle */}
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              showAdvanced || activeFiltersCount > 0
                ? 'bg-blue-600 border-blue-600 text-white'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
            {activeFiltersCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-white text-blue-600 text-[10px] font-bold flex items-center justify-center">
                {activeFiltersCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Property Type & Gender Quick Select */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-100 flex-wrap gap-2 text-xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="font-semibold text-slate-500 mr-1">Type:</span>
          {(
            [
              { id: 'all', label: 'All Stays' },
              { id: 'pg', label: 'PGs' },
              { id: 'flat', label: 'Student Flats' },
              { id: 'hostel', label: 'Hostels' },
              { id: 'room', label: 'Studio Rooms' },
            ] as const
          ).map((t) => {
            const isSelected = filters.propertyType === t.id;
            return (
              <button
                key={t.id}
                onClick={() => onFilterChange((prev) => ({ ...prev, propertyType: t.id }))}
                className={`px-3 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {t.label}
              </button>
            );
          })}

          <div className="h-4 w-px bg-slate-200 mx-1 hidden sm:block" />

          <span className="font-semibold text-slate-500 mr-1 hidden sm:inline">Gender:</span>
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'boys', label: 'Boys' },
              { id: 'girls', label: 'Girls' },
              { id: 'co-ed', label: 'Co-ed' },
            ] as const
          ).map((g) => {
            const isSelected = filters.gender === g.id;
            return (
              <button
                key={g.id}
                onClick={() => onFilterChange((prev) => ({ ...prev, gender: g.id }))}
                className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {g.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-slate-500 font-medium">
            <strong className="text-slate-900 font-bold">{totalResults}</strong> properties found
          </span>
          {activeFiltersCount > 0 && (
            <button
              onClick={handleResetFilters}
              className="text-blue-600 hover:text-blue-700 font-semibold hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Advanced Filter Drawer */}
      {showAdvanced && (
        <div className="pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-5 bg-slate-50 p-4 rounded-xl">
          
          {/* Room Sharing */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Room Sharing Option
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'all', label: 'Any Sharing' },
                  { id: 'single', label: 'Single Private' },
                  { id: 'double', label: 'Double Sharing' },
                  { id: 'triple', label: 'Triple Sharing' },
                  { id: 'entire_flat', label: 'Entire Flat' },
                ] as const
              ).map((sh) => (
                <button
                  key={sh.id}
                  onClick={() => onFilterChange((prev) => ({ ...prev, roomSharing: sh.id }))}
                  className={`p-2 rounded-lg text-xs font-semibold border text-left transition-colors cursor-pointer ${
                    filters.roomSharing === sh.id
                      ? 'bg-white border-blue-600 text-blue-700 shadow-xs'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {sh.label}
                </button>
              ))}
            </div>
          </div>

          {/* Budget Range */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Max Monthly Rent
              </label>
              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                ₹{filters.maxPrice.toLocaleString()} / mo
              </span>
            </div>
            <input
              type="range"
              min={5000}
              max={35000}
              step={1000}
              value={filters.maxPrice}
              onChange={(e) => onFilterChange((prev) => ({ ...prev, maxPrice: Number(e.target.value) }))}
              className="w-full accent-blue-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 mt-1 font-medium">
              <span>₹5,000</span>
              <span>₹18,000 (Average PG)</span>
              <span>₹35,000+</span>
            </div>
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Sort By
            </label>
            <select
              value={filters.sortBy}
              onChange={(e) => onFilterChange((prev) => ({ ...prev, sortBy: e.target.value as any }))}
              className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="recommended">Recommended & Verified Stays</option>
              <option value="nearest_college">Nearest to College Campus</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated (4.8+ Stars)</option>
            </select>

            <div className="mt-3">
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Key Amenities
              </label>
              <div className="flex flex-wrap gap-1.5">
                {AMENITIES_LIST.slice(0, 6).map((amenity) => {
                  const isChecked = filters.selectedAmenities.includes(amenity.id);
                  return (
                    <button
                      key={amenity.id}
                      onClick={() => toggleAmenity(amenity.id)}
                      className={`px-2 py-0.5 rounded text-[11px] font-medium border transition-colors cursor-pointer ${
                        isChecked
                          ? 'bg-blue-50 border-blue-300 text-blue-700 font-bold'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {amenity.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

