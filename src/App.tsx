import React, { useState, useMemo } from 'react';
import { 
  Navbar 
} from './components/Navbar';
import { 
  SearchAndFilters 
} from './components/SearchAndFilters';
import { 
  PropertyCard 
} from './components/PropertyCard';
import { 
  InteractiveMap 
} from './components/InteractiveMap';
import { 
  PropertyDetailModal 
} from './components/PropertyDetailModal';
import { 
  BookingModal 
} from './components/BookingModal';
import { 
  ScheduleVisitModal 
} from './components/ScheduleVisitModal';
import { 
  OwnerContactModal 
} from './components/OwnerContactModal';
import { 
  RoommateFinder 
} from './components/RoommateFinder';
import { 
  AiCampusAdvisor 
} from './components/AiCampusAdvisor';
import { 
  ListPropertyModal, InitialLocationData 
} from './components/ListPropertyModal';
import { 
  MyBookingsView 
} from './components/MyBookingsView';

import { 
  Property, FilterState, BookingRequest, VisitSchedule, RoomSharing 
} from './types';
import { 
  INITIAL_PROPERTIES, INITIAL_BOOKINGS, INITIAL_VISITS 
} from './data/mockData';
import { 
  LayoutGrid, Map as MapIcon, ArrowUpDown, Sparkles, Building2, 
  CheckCircle2, ShieldCheck, Heart, Users, Compass, HelpCircle 
} from 'lucide-react';

export function App() {
  // Navigation & View State
  const [activeView, setActiveView] = useState<'explore' | 'map' | 'roommates' | 'ai-advisor' | 'my-bookings'>('explore');
  const [selectedCity, setSelectedCity] = useState('all');

  // Properties State (with initial mock data and ability for owners to list)
  const [properties, setProperties] = useState<Property[]>(INITIAL_PROPERTIES);
  const [savedPropertyIds, setSavedPropertyIds] = useState<string[]>(['prop-1', 'prop-3']);

  // Filters State
  const [filters, setFilters] = useState<FilterState>({
    city: 'all',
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

  // Modals & Selection States
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [bookingProperty, setBookingProperty] = useState<Property | null>(null);
  const [visitingProperty, setVisitingProperty] = useState<Property | null>(null);
  const [contactingProperty, setContactingProperty] = useState<Property | null>(null);
  const [isListModalOpen, setIsListModalOpen] = useState(false);
  const [locationForListing, setLocationForListing] = useState<InitialLocationData | null>(null);

  // Student Bookings & Scheduled Visits State
  const [bookings, setBookings] = useState<BookingRequest[]>(INITIAL_BOOKINGS);
  const [visits, setVisits] = useState<VisitSchedule[]>(INITIAL_VISITS);

  // Layout preference on Explore tab: 'grid' vs 'split_map'
  const [exploreLayout, setExploreLayout] = useState<'grid' | 'split_map'>('grid');

  // Handle City Change from Navbar
  const handleCityChange = (cityId: string) => {
    setSelectedCity(cityId);
    setFilters((prev) => ({ ...prev, city: cityId }));
  };

  // Toggle Save Property
  const handleToggleSave = (propertyId: string) => {
    setSavedPropertyIds((prev) =>
      prev.includes(propertyId)
        ? prev.filter((id) => id !== propertyId)
        : [...prev, propertyId]
    );
  };

  // Trigger listing modal prefilled with map clicked GPS coordinates
  const handleListPropertyAtLocation = (loc: InitialLocationData) => {
    setLocationForListing(loc);
    setIsListModalOpen(true);
  };

  // Add new Property from Landlord form
  const handleAddProperty = (newProperty: Property) => {
    setProperties([newProperty, ...properties]);
  };

  // Booking Confirmation Handler
  const handleConfirmBooking = (newBooking: BookingRequest) => {
    setBookings([newBooking, ...bookings]);
  };

  // Visit Confirmation Handler
  const handleConfirmSchedule = (newVisit: VisitSchedule) => {
    setVisits([newVisit, ...visits]);
  };

  // Cancel Visit Handler
  const handleCancelVisit = (visitId: string) => {
    setVisits(visits.filter((v) => v.id !== visitId));
  };

  // Filtered Properties Calculation
  const filteredProperties = useMemo(() => {
    return properties.filter((p) => {
      // City
      if (filters.city !== 'all' && p.city !== filters.city) return false;

      // Type
      if (filters.propertyType !== 'all' && p.type !== filters.propertyType) return false;

      // Gender
      if (filters.gender !== 'all' && p.gender !== filters.gender && p.gender !== 'co-ed') {
        return false;
      }

      // Sharing
      if (filters.roomSharing !== 'all') {
        if (!p.sharingOptions.includes(filters.roomSharing as RoomSharing)) return false;
      }

      // Price
      if (p.rentPerMonth < filters.minPrice || p.rentPerMonth > filters.maxPrice) return false;

      // Meal
      if (filters.mealIncluded === 'yes' && !p.mealPlan.included) return false;
      if (filters.mealIncluded === 'no' && p.mealPlan.included) return false;

      // AC
      if (filters.acRequired && !p.amenities.includes('ac')) return false;

      // Wifi
      if (filters.wifiRequired && !p.amenities.includes('wifi')) return false;

      // Curfew Flexible (no strict early curfew)
      if (filters.curfewFlexible && p.houseRules.curfew.includes('9:30')) return false;

      // Selected Specific Amenities
      if (filters.selectedAmenities.length > 0) {
        const hasAllAmenities = filters.selectedAmenities.every((aId) =>
          p.amenities.includes(aId)
        );
        if (!hasAllAmenities) return false;
      }

      // Search Query
      if (filters.searchQuery.trim()) {
        const q = filters.searchQuery.toLowerCase();
        const matchesTitle = p.title.toLowerCase().includes(q);
        const matchesArea = p.area.toLowerCase().includes(q);
        const matchesCity = p.city.toLowerCase().includes(q);
        const matchesUniv = p.nearestUniversities?.some((u) => u.name.toLowerCase().includes(q));
        const matchesTransit = p.nearestTransit.toLowerCase().includes(q);

        if (!matchesTitle && !matchesArea && !matchesCity && !matchesUniv && !matchesTransit) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      if (filters.sortBy === 'price_asc') return a.rentPerMonth - b.rentPerMonth;
      if (filters.sortBy === 'price_desc') return b.rentPerMonth - a.rentPerMonth;
      if (filters.sortBy === 'rating') return b.rating - a.rating;
      if (filters.sortBy === 'nearest_college') {
        const distA = a.nearestUniversities?.[0]?.distanceKm || 99;
        const distB = b.nearestUniversities?.[0]?.distanceKm || 99;
        return distA - distB;
      }
      return 0; // default recommended
    });
  }, [properties, filters]);

  // Saved Properties List
  const savedPropertiesList = useMemo(() => {
    return properties.filter((p) => savedPropertyIds.includes(p.id));
  }, [properties, savedPropertyIds]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 selection:bg-blue-600 selection:text-white">
      
      {/* Universal Top Navigation */}
      <Navbar
        activeTab={activeView}
        onSelectTab={setActiveView}
        selectedCity={selectedCity}
        onSelectCity={handleCityChange}
        onOpenListProperty={() => setIsListModalOpen(true)}
        savedCount={savedPropertyIds.length}
        bookingsCount={bookings.length}
      />

      {/* Main View Router */}
      <main className="flex-1">
        
        {/* VIEW 1: EXPLORE (SEARCH & DISCOVERY) */}
        {activeView === 'explore' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
            
            {/* Hero Student Banner */}
            <div className="bg-slate-900 rounded-xl p-6 sm:p-7 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-slate-800 relative overflow-hidden">
              <div className="space-y-2 z-10 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className="bg-blue-500/20 text-blue-300 text-[10px] font-bold px-2.5 py-0.5 rounded uppercase tracking-wider border border-blue-500/30">
                    Verified Student Housing
                  </span>
                  <span className="text-xs text-slate-300 font-medium">
                    0 Brokerage • Direct Landlord WhatsApp
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Find Your Ideal PG, Flat & Hostel Near Campus
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                  Search 100% verified student accommodations with home-cooked meals, high-speed WiFi, proximity to top universities, and zero broker commissions.
                </p>
              </div>

              <div className="z-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto shrink-0">
                <button
                  onClick={() => setActiveView('map')}
                  className="px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <MapIcon className="w-4 h-4 text-blue-400" />
                  <span>Interactive Map</span>
                </button>

                <button
                  onClick={() => setActiveView('ai-advisor')}
                  className="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-blue-200" />
                  <span>AI Housing Advisor</span>
                </button>
              </div>
            </div>

            {/* Filter Component */}
            <SearchAndFilters
              filters={filters}
              onFilterChange={setFilters}
              totalResults={filteredProperties.length}
            />

            {/* Results Header & Layout Switcher */}
            <div className="flex items-center justify-between gap-4 pt-1">
              <div>
                <h2 className="font-bold text-lg text-slate-900">
                  {selectedCity !== 'all' ? `Student Stays in ${selectedCity}` : 'Available Student Stays'}
                </h2>
                <p className="text-xs text-slate-500 font-medium">
                  Showing {filteredProperties.length} verified listings with transparent student pricing
                </p>
              </div>

              <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200 shadow-2xs">
                <button
                  onClick={() => setExploreLayout('grid')}
                  className={`px-2.5 py-1.5 rounded-md transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold ${
                    exploreLayout === 'grid'
                      ? 'bg-blue-50 text-blue-700 font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title="Grid View"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Grid</span>
                </button>

                <button
                  onClick={() => setExploreLayout('split_map')}
                  className={`px-2.5 py-1.5 rounded-md transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold ${
                    exploreLayout === 'split_map'
                      ? 'bg-blue-50 text-blue-700 font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title="Split Map View"
                >
                  <MapIcon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Map & List</span>
                </button>
              </div>
            </div>

            {/* Properties View */}
            {exploreLayout === 'grid' ? (
              <div>
                {filteredProperties.length === 0 ? (
                  <div className="bg-white rounded-xl p-12 text-center border border-slate-200 shadow-sm space-y-3">
                    <div className="w-12 h-12 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center mx-auto">
                      <Building2 className="w-6 h-6" />
                    </div>
                    <h3 className="font-bold text-base text-slate-900">No Accommodations Found</h3>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">
                      We couldn&apos;t find student stays matching your current filters. Try resetting budget or widening the radius.
                    </p>
                    <button
                      onClick={() =>
                        setFilters({
                          city: 'all',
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
                        })
                      }
                      className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors shadow-xs cursor-pointer"
                    >
                      Reset All Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredProperties.map((property) => (
                      <PropertyCard
                        key={property.id}
                        property={property}
                        onSelect={setSelectedProperty}
                        onBook={setBookingProperty}
                        onScheduleVisit={setVisitingProperty}
                        onContactOwner={setContactingProperty}
                        isSaved={savedPropertyIds.includes(property.id)}
                        onToggleSave={handleToggleSave}
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* Split Screen Map + List View */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-6 space-y-4 max-h-[750px] overflow-y-auto pr-1">
                  {filteredProperties.map((property) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      onSelect={setSelectedProperty}
                      onBook={setBookingProperty}
                      onScheduleVisit={setVisitingProperty}
                      onContactOwner={setContactingProperty}
                      isSaved={savedPropertyIds.includes(property.id)}
                      onToggleSave={handleToggleSave}
                    />
                  ))}
                </div>

                <div className="lg:col-span-6 sticky top-24 h-[750px]">
                  <InteractiveMap
                    properties={filteredProperties}
                    selectedProperty={selectedProperty}
                    onSelectProperty={setSelectedProperty}
                    onBookProperty={setBookingProperty}
                    onScheduleVisit={setVisitingProperty}
                    cityFilter={selectedCity}
                    onListPropertyAtLocation={handleListPropertyAtLocation}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* VIEW 2: FULLSCREEN INTERACTIVE MAP VIEW */}
        {activeView === 'map' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
            <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
                  <MapIcon className="w-4 h-4 text-blue-600" />
                  Nearby Rooms, PGs & Student Hostels Map
                </h2>
                <p className="text-xs text-slate-500 font-normal">
                  Explore verified student PG stays, single rooms, flats, and hostels clustered around universities. Filter by walking distance, click anywhere on the map to list a property, and book or schedule visits.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveView('explore')}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Switch to Grid View
                </button>
              </div>
            </div>

            <div className="h-[720px] w-full">
              <InteractiveMap
                properties={filteredProperties}
                selectedProperty={selectedProperty}
                onSelectProperty={setSelectedProperty}
                onBookProperty={setBookingProperty}
                onScheduleVisit={setVisitingProperty}
                cityFilter={selectedCity}
                onListPropertyAtLocation={handleListPropertyAtLocation}
              />
            </div>
          </div>
        )}

        {/* VIEW 3: ROOMMATE & FLATMATE FINDER */}
        {activeView === 'roommates' && <RoommateFinder city={selectedCity} />}

        {/* VIEW 4: AI HOUSING & BUDGET ADVISOR */}
        {activeView === 'ai-advisor' && <AiCampusAdvisor />}

        {/* VIEW 5: STUDENT DASHBOARD (BOOKINGS & TOURS) */}
        {activeView === 'my-bookings' && (
          <MyBookingsView
            bookings={bookings}
            visits={visits}
            savedProperties={savedPropertiesList}
            onSelectProperty={setSelectedProperty}
            onCancelVisit={handleCancelVisit}
            onBookSaved={setBookingProperty}
          />
        )}
      </main>

      {/* MODALS */}

      {/* 1. Full Property Detail Modal */}
      <PropertyDetailModal
        property={selectedProperty}
        onClose={() => setSelectedProperty(null)}
        onBook={(prop) => {
          setSelectedProperty(null);
          setBookingProperty(prop);
        }}
        onScheduleVisit={(prop) => {
          setSelectedProperty(null);
          setVisitingProperty(prop);
        }}
        onContactOwner={(prop) => {
          setSelectedProperty(null);
          setContactingProperty(prop);
        }}
        isSaved={selectedProperty ? savedPropertyIds.includes(selectedProperty.id) : false}
        onToggleSave={handleToggleSave}
      />

      {/* 2. Instant Booking Reservation Modal */}
      <BookingModal
        property={bookingProperty}
        onClose={() => setBookingProperty(null)}
        onConfirmBooking={handleConfirmBooking}
      />

      {/* 3. Schedule Campus Visit Modal */}
      <ScheduleVisitModal
        property={visitingProperty}
        onClose={() => setVisitingProperty(null)}
        onConfirmSchedule={handleConfirmSchedule}
      />

      {/* 4. Owner & Warden Direct Contact Modal */}
      <OwnerContactModal
        property={contactingProperty}
        onClose={() => setContactingProperty(null)}
      />

      {/* 5. List Property Modal (with Gemini AI text generator & Map Pin support) */}
      <ListPropertyModal
        isOpen={isListModalOpen}
        onClose={() => {
          setIsListModalOpen(false);
          setLocationForListing(null);
        }}
        onAddProperty={handleAddProperty}
        initialLocation={locationForListing}
      />

      {/* Universal Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-10 border-t border-slate-800 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-3 md:col-span-2">
              <div className="flex items-center gap-2 text-white font-bold text-base">
                <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white text-xs">
                  🎓
                </div>
                <span>CampusNest</span>
              </div>
              <p className="text-slate-400 text-xs max-w-sm leading-relaxed">
                Dedicated student housing discovery platform. Verified PGs, student flats, and hostels with zero brokerage, transparent food menus, and direct landlord communication.
              </p>
              <div className="flex items-center gap-2 text-[11px] text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
                <span>100% Student Verified Stays & Warden Background Checks</span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-white uppercase text-[11px] tracking-wider">Top Student Cities</h4>
              <ul className="space-y-1 text-slate-400">
                <li>Delhi (North & South Campus)</li>
                <li>Bengaluru (Koramangala, Electronic City)</li>
                <li>Pune (Viman Nagar, Kothrud)</li>
                <li>Mumbai (Powai, Juhu)</li>
                <li>Kota (Landmark, Vigyan Nagar)</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-white uppercase text-[11px] tracking-wider">Student Assistance</h4>
              <ul className="space-y-1 text-slate-400">
                <li>0 Brokerage Guarantee</li>
                <li>Curfew & Guest Guidelines</li>
                <li>Roommate Compatibility Matcher</li>
                <li>Gemini AI Budget Planner</li>
                <li>Physical & Live Video Tours</li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px]">
            <span>© {new Date().getFullYear()} CampusNest • Built for students moving out for studies</span>
            <div className="flex items-center gap-4">
              <span>Privacy & Safety</span>
              <span>Terms of Booking</span>
              <span>Warden Portal</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
