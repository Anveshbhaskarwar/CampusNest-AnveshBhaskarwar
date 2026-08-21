import React from 'react';
import { Home, MapPin, Users, Sparkles, PlusCircle, Bookmark, ShieldCheck, Compass, PhoneCall, Search } from 'lucide-react';
import { CITIES_LIST } from '../data/mockData';
import { CitySearchBox } from './CitySearchBox';

interface NavbarProps {
  activeTab: 'explore' | 'map' | 'roommates' | 'ai-advisor' | 'my-bookings';
  onSelectTab?: (tab: 'explore' | 'map' | 'roommates' | 'ai-advisor' | 'my-bookings') => void;
  setActiveTab?: (tab: 'explore' | 'map' | 'roommates' | 'ai-advisor' | 'my-bookings') => void;
  selectedCity: string;
  onSelectCity?: (city: string) => void;
  onCityChange?: (city: string) => void;
  onOpenListProperty: () => void;
  savedCount?: number;
  bookingsCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  setActiveTab,
  selectedCity,
  onSelectCity,
  onCityChange,
  onOpenListProperty,
  savedCount = 0,
  bookingsCount = 0,
}) => {
  const handleTabChange = (tab: 'explore' | 'map' | 'roommates' | 'ai-advisor' | 'my-bookings') => {
    if (onSelectTab) onSelectTab(tab);
    if (setActiveTab) setActiveTab(tab);
  };

  const handleCitySelect = (city: string) => {
    if (onSelectCity) onSelectCity(city);
    if (onCityChange) onCityChange(city);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm shrink-0">
      {/* Top Professional Polish Announcement & Student Support Line */}
      <div className="bg-slate-900 text-slate-300 text-xs py-1.5 px-4 sm:px-8 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="bg-blue-600 text-white font-bold px-1.5 py-0.5 rounded text-[10px] tracking-wide uppercase">
              Verified
            </span>
            <span className="hidden sm:inline text-slate-300 text-xs">
              100% Zero-Brokerage Verified Student Housing near Top Campuses & Universities
            </span>
            <span className="sm:hidden text-slate-300 text-xs">
              Verified Student Housing Near Campuses
            </span>
          </div>
          <div className="flex items-center gap-4 text-slate-300">
            <span className="flex items-center gap-1 text-[11px]">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Direct Owner Contact
            </span>
            <a
              href="tel:1800123456"
              className="hidden md:flex items-center gap-1 hover:text-white transition-colors"
              title="Student Housing Helpline"
            >
              <PhoneCall className="w-3 h-3 text-blue-400" />
              <span>Student Support: 1800-CAMPUS</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main navigation container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & City Selector */}
          <div className="flex items-center gap-4 md:gap-6">
            <button
              onClick={() => handleTabChange('explore')}
              className="flex items-center gap-2.5 text-left group cursor-pointer"
            >
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-sm group-hover:bg-blue-700 transition-colors">
                <div className="w-4 h-4 border-2 border-white rounded-xs flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-white rounded-xs" />
                </div>
              </div>
              <div>
                <span className="font-bold text-xl tracking-tight text-slate-800 flex items-center">
                  Campus<span className="text-blue-600">Nest</span>
                </span>
              </div>
            </button>

            {/* City Selector Search Box */}
            <div className="flex items-center">
              <CitySearchBox
                selectedCity={selectedCity}
                onSelectCity={handleCitySelect}
                includeAllOption={true}
                allowCustomCity={true}
                variant="navbar"
                id="navbar-city-search"
              />
            </div>
          </div>

          {/* Navigation Links (Desktop) */}
          <nav className="hidden lg:flex items-center gap-1">
            <button
              onClick={() => handleTabChange('explore')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'explore'
                  ? 'bg-blue-50 text-blue-600 font-semibold'
                  : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
              }`}
            >
              <Compass className="w-4 h-4" />
              Find Housing
            </button>

            <button
              onClick={() => handleTabChange('map')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'map'
                  ? 'bg-blue-50 text-blue-600 font-semibold'
                  : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
              }`}
            >
              <MapPin className="w-4 h-4" />
              Campus Map
            </button>

            <button
              onClick={() => handleTabChange('roommates')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'roommates'
                  ? 'bg-blue-50 text-blue-600 font-semibold'
                  : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
              }`}
            >
              <Users className="w-4 h-4" />
              Find Roommate
            </button>

            <button
              onClick={() => handleTabChange('ai-advisor')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'ai-advisor'
                  ? 'bg-blue-600 text-white font-semibold shadow-sm'
                  : 'text-blue-600 hover:bg-blue-50'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              AI Advisor
            </button>

            <button
              onClick={() => handleTabChange('my-bookings')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors relative cursor-pointer ${
                activeTab === 'my-bookings'
                  ? 'bg-blue-50 text-blue-600 font-semibold'
                  : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              My Bookings
              {bookingsCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded-full bg-blue-600 text-white text-[10px] font-bold">
                  {bookingsCount}
                </span>
              )}
            </button>
          </nav>

          {/* Right Action & User Profile Info */}
          <div className="flex items-center gap-3">
            <button
              onClick={onOpenListProperty}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-sm transition-colors shadow-sm cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>List Property</span>
            </button>

            <div className="hidden md:flex items-center gap-2.5 pl-4 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center text-blue-600 font-bold text-xs">
                JD
              </div>
              <div className="flex flex-col text-left">
                <span className="text-xs font-semibold text-slate-800 leading-tight">Student User</span>
                <span className="text-[10px] text-slate-400">Delhi University</span>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Tab Bar */}
        <div className="lg:hidden flex items-center justify-between border-t border-slate-100 py-2 overflow-x-auto gap-1 text-xs">
          <button
            onClick={() => handleTabChange('explore')}
            className={`px-2.5 py-1.5 rounded-lg font-semibold shrink-0 cursor-pointer ${
              activeTab === 'explore' ? 'bg-blue-50 text-blue-600' : 'text-slate-600'
            }`}
          >
            Explore
          </button>
          <button
            onClick={() => handleTabChange('map')}
            className={`px-2.5 py-1.5 rounded-lg font-semibold shrink-0 cursor-pointer ${
              activeTab === 'map' ? 'bg-blue-50 text-blue-600' : 'text-slate-600'
            }`}
          >
            Campus Map
          </button>
          <button
            onClick={() => handleTabChange('roommates')}
            className={`px-2.5 py-1.5 rounded-lg font-semibold shrink-0 cursor-pointer ${
              activeTab === 'roommates' ? 'bg-blue-50 text-blue-600' : 'text-slate-600'
            }`}
          >
            Roommates
          </button>
          <button
            onClick={() => handleTabChange('ai-advisor')}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-semibold shrink-0 cursor-pointer ${
              activeTab === 'ai-advisor' ? 'bg-blue-600 text-white' : 'text-blue-600 bg-blue-50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            AI Advisor
          </button>
          <button
            onClick={() => handleTabChange('my-bookings')}
            className={`px-2.5 py-1.5 rounded-lg font-semibold shrink-0 cursor-pointer ${
              activeTab === 'my-bookings' ? 'bg-blue-50 text-blue-600' : 'text-slate-600'
            }`}
          >
            Bookings ({bookingsCount})
          </button>
        </div>
      </div>
    </header>
  );
};

