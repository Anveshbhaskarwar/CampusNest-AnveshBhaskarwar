import React, { useEffect, useRef, useState, useMemo } from 'react';
import L from 'leaflet';
import { 
  MapPin, Navigation, Compass, ExternalLink, ShieldCheck, 
  ChevronRight, X, Phone, UtensilsCrossed, Building2, 
  GraduationCap, Search, SlidersHorizontal, Sparkles, 
  Calendar, CheckCircle2, MessageSquare, List, Map as MapIcon, 
  Layers, Eye, Filter, ArrowRight, Bed, PlusCircle
} from 'lucide-react';
import { Property, PropertyType } from '../types';

interface InteractiveMapProps {
  properties: Property[];
  selectedProperty: Property | null;
  onSelectProperty: (property: Property) => void;
  onBookProperty: (property: Property) => void;
  onScheduleVisit: (property: Property) => void;
  cityFilter: string;
  onListPropertyAtLocation?: (loc: {
    lat: number;
    lng: number;
    city?: string;
    area?: string;
    address?: string;
    collegeName?: string;
    collegeDistance?: number;
  }) => void;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  properties,
  selectedProperty,
  onSelectProperty,
  onBookProperty,
  onScheduleVisit,
  cityFilter,
  onListPropertyAtLocation,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);
  const routeLayerGroupRef = useRef<L.LayerGroup | null>(null);

  // Map Filter State
  const [typeFilter, setTypeFilter] = useState<'all' | PropertyType>('all');
  const [maxDistanceKm, setMaxDistanceKm] = useState<number | null>(null);
  const [foodOnly, setFoodOnly] = useState(false);
  const [acOnly, setAcOnly] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(true);
  const [activePropertyPreview, setActivePropertyPreview] = useState<Property | null>(selectedProperty);
  const [mapReady, setMapReady] = useState(false);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedCampus, setSelectedCampus] = useState<string>('all');
  const [pinModeActive, setPinModeActive] = useState(false);

  // Map clicked location for listing property
  const [clickedLocation, setClickedLocation] = useState<{
    lat: number;
    lng: number;
    city?: string;
    area?: string;
    nearestUnivName?: string;
    nearestUnivDistKm?: number;
  } | null>(null);

  // Extract all unique university campuses in the current city/dataset
  const campusList = useMemo(() => {
    const map = new Map<string, { name: string; lat: number; lng: number; propertyCount: number }>();
    
    properties.forEach((p) => {
      p.nearestUniversities?.forEach((u) => {
        const simpleName = u.name.split('(')[0].trim();
        const existing = map.get(simpleName);
        if (existing) {
          existing.propertyCount += 1;
        } else {
          // Approximate college pin location based on property and distance
          map.set(simpleName, {
            name: simpleName,
            lat: p.lat + 0.0035,
            lng: p.lng - 0.003,
            propertyCount: 1,
          });
        }
      });
    });

    return Array.from(map.values());
  }, [properties]);

  // Calculate distance between two lat/lng coordinates (Haversine in km)
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Earth radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Number((R * c).toFixed(2));
  };

  // Filter properties according to map toolbar controls
  const displayedProperties = useMemo(() => {
    return properties.filter((p) => {
      // Type filter (pg, flat, hostel, room)
      if (typeFilter !== 'all' && p.type !== typeFilter) return false;

      // Distance to college filter
      if (maxDistanceKm !== null) {
        const closestUniv = p.nearestUniversities?.[0]?.distanceKm ?? 99;
        if (closestUniv > maxDistanceKm) return false;
      }

      // Food filter
      if (foodOnly && !p.mealPlan.included) return false;

      // AC filter
      if (acOnly && !p.amenities.includes('ac')) return false;

      // Selected Campus filter
      if (selectedCampus !== 'all') {
        const hasCampus = p.nearestUniversities?.some((u) =>
          u.name.toLowerCase().includes(selectedCampus.toLowerCase())
        );
        if (!hasCampus) return false;
      }

      return true;
    });
  }, [properties, typeFilter, maxDistanceKm, foodOnly, acOnly, selectedCampus]);

  // Count by accommodation type for category chips
  const typeCounts = useMemo(() => {
    const counts = { all: properties.length, pg: 0, flat: 0, hostel: 0, room: 0 };
    properties.forEach((p) => {
      if (p.type in counts) {
        counts[p.type as PropertyType] += 1;
      }
    });
    return counts;
  }, [properties]);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const defaultCenter: [number, number] = [28.6942, 77.2090]; // Delhi North Campus default

      const map = L.map(mapContainerRef.current, {
        center: defaultCenter,
        zoom: 13,
        zoomControl: false,
      });

      // Add high-resolution OpenStreetMap Tile Layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      // Custom Zoom control in bottom right
      L.control.zoom({ position: 'bottomright' }).addTo(map);

      const markersGroup = L.layerGroup().addTo(map);
      markersGroupRef.current = markersGroup;

      const routeGroup = L.layerGroup().addTo(map);
      routeLayerGroupRef.current = routeGroup;

      // Handle click on any location on the map to give chance to list property
      map.on('click', (e: L.LeafletMouseEvent) => {
        const lat = Number(e.latlng.lat.toFixed(6));
        const lng = Number(e.latlng.lng.toFixed(6));

        // Find nearest campus from campusList
        let closestCampus: { name: string; lat: number; lng: number; propertyCount: number } | null = null;
        let minDistance = Infinity;

        campusList.forEach((c) => {
          const d = calculateDistance(lat, lng, c.lat, c.lng);
          if (d < minDistance) {
            minDistance = d;
            closestCampus = c;
          }
        });

        const derivedCity = cityFilter !== 'all' ? cityFilter : (closestCampus ? 'Delhi' : 'Delhi');
        const derivedArea = closestCampus
          ? `Near ${closestCampus.name} (${minDistance.toFixed(1)} km)`
          : `Campus Zone (${lat.toFixed(3)}, ${lng.toFixed(3)})`;

        setActivePropertyPreview(null);
        setClickedLocation({
          lat,
          lng,
          city: derivedCity,
          area: derivedArea,
          nearestUnivName: closestCampus ? closestCampus.name : undefined,
          nearestUnivDistKm: minDistance !== Infinity ? Number(minDistance.toFixed(2)) : undefined,
        });
      });

      mapInstanceRef.current = map;
      setMapReady(true);
    }

    return () => {
      // Cleanup if needed
    };
  }, [campusList, cityFilter]);

  // Update Markers, Campus Pins & Route Connection
  useEffect(() => {
    if (!mapInstanceRef.current || !markersGroupRef.current || !routeLayerGroupRef.current) return;

    const map = mapInstanceRef.current;
    const markersGroup = markersGroupRef.current;
    const routeGroup = routeLayerGroupRef.current;

    markersGroup.clearLayers();
    routeGroup.clearLayers();

    const bounds: L.LatLngTuple[] = [];

    // Add College / University Hub Landmark Pins
    campusList.forEach((campus) => {
      const isSelectedCollege = selectedCampus === campus.name;
      const univIcon = L.divIcon({
        className: 'custom-univ-marker',
        html: `
          <div class="custom-college-pin ${isSelectedCollege ? 'ring-2 ring-amber-400 font-bold' : ''}" style="background: #0f172a; color: #fbbf24; border: 2px solid #f59e0b; border-radius: 9999px; padding: 4px 10px; font-size: 11px; display: flex; align-items: center; gap: 4px; box-shadow: 0 4px 12px rgba(0,0,0,0.3);">
            <span>🎓</span>
            <span>${campus.name}</span>
            <span style="background: #f59e0b; color: #000; font-size: 9px; font-weight: 800; border-radius: 9999px; padding: 1px 5px; margin-left: 2px;">${campus.propertyCount}</span>
          </div>
        `,
        iconSize: [140, 26],
        iconAnchor: [70, 13],
      });

      const collegeMarker = L.marker([campus.lat, campus.lng], { icon: univIcon });
      collegeMarker.on('click', () => {
        setSelectedCampus(campus.name);
        map.setView([campus.lat, campus.lng], 15, { animate: true });
      });

      collegeMarker.addTo(markersGroup);
      bounds.push([campus.lat, campus.lng]);
    });

    // Add Pinned Map Location Marker if user clicked a map point to list property
    if (clickedLocation) {
      const clickIcon = L.divIcon({
        className: 'custom-clicked-marker',
        html: `
          <div style="background: #2563eb; color: #ffffff; border: 2.5px solid #ffffff; border-radius: 9999px; padding: 4px 11px; font-size: 11px; font-weight: 800; display: flex; align-items: center; gap: 4px; box-shadow: 0 4px 16px rgba(37,99,235,0.7); animation: bounce 1s infinite alternate; cursor: pointer;">
            <span style="font-size: 13px;">📍</span>
            <span>Post Property Here</span>
          </div>
        `,
        iconSize: [150, 30],
        iconAnchor: [75, 15],
      });

      const clickMarker = L.marker([clickedLocation.lat, clickedLocation.lng], {
        icon: clickIcon,
        zIndexOffset: 2000,
      });

      clickMarker.on('click', () => {
        if (onListPropertyAtLocation) {
          onListPropertyAtLocation({
            lat: clickedLocation.lat,
            lng: clickedLocation.lng,
            city: clickedLocation.city,
            area: clickedLocation.area,
            collegeName: clickedLocation.nearestUnivName,
            collegeDistance: clickedLocation.nearestUnivDistKm,
          });
        }
      });

      clickMarker.addTo(markersGroup);
      bounds.push([clickedLocation.lat, clickedLocation.lng]);
    }

    // Add Property Markers (PG, Flat, Hostel, Room)
    displayedProperties.forEach((property) => {
      const isSelected = activePropertyPreview?.id === property.id || selectedProperty?.id === property.id;
      const priceK = property.rentPerMonth >= 1000 ? `₹${(property.rentPerMonth / 1000).toFixed(1)}k` : `₹${property.rentPerMonth}`;
      
      const pinClass = property.type === 'pg' 
        ? 'pin-pg' 
        : property.type === 'flat' 
        ? 'pin-flat' 
        : property.type === 'hostel' 
        ? 'pin-hostel' 
        : 'pin-room';

      const typeEmoji = property.type === 'pg' 
        ? '🏡' 
        : property.type === 'flat' 
        ? '🏢' 
        : property.type === 'hostel' 
        ? '🛏️' 
        : '🚪';

      const customIcon = L.divIcon({
        className: 'custom-map-marker',
        html: `
          <div class="custom-property-pin ${pinClass} ${isSelected ? 'selected' : ''}" id="map-pin-${property.id}">
            <span>${typeEmoji}</span>
            <span>${priceK}</span>
          </div>
        `,
        iconSize: [64, 28],
        iconAnchor: [32, 14],
      });

      const marker = L.marker([property.lat, property.lng], { icon: customIcon });
      
      marker.on('click', () => {
        setActivePropertyPreview(property);
        onSelectProperty(property);
        map.panTo([property.lat, property.lng], { animate: true });
      });

      marker.addTo(markersGroup);
      bounds.push([property.lat, property.lng]);
    });

    // Draw Commute Connection Line if an active property is selected
    if (activePropertyPreview && activePropertyPreview.nearestUniversities?.[0]) {
      const univName = activePropertyPreview.nearestUniversities[0].name.split('(')[0].trim();
      const campusObj = campusList.find((c) => c.name.includes(univName) || univName.includes(c.name));
      
      if (campusObj) {
        const polyline = L.polyline(
          [
            [activePropertyPreview.lat, activePropertyPreview.lng],
            [campusObj.lat, campusObj.lng],
          ],
          {
            color: '#2563eb',
            weight: 3,
            dashArray: '6, 8',
            opacity: 0.8,
          }
        );
        polyline.addTo(routeGroup);
      }
    }

    // Adjust Map Viewport
    if (bounds.length > 0) {
      if (activePropertyPreview) {
        map.setView([activePropertyPreview.lat, activePropertyPreview.lng], 15, { animate: true });
      } else if (bounds.length > 1) {
        map.fitBounds(L.latLngBounds(bounds), { padding: [50, 50], maxZoom: 15 });
      }
    }
  }, [displayedProperties, activePropertyPreview, selectedProperty, campusList, selectedCampus, mapReady, clickedLocation]);

  // Handle locating student via browser Geolocation API
  const handleLocateMe = () => {
    if (!navigator.geolocation || !mapInstanceRef.current) return;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserCoords({ lat: latitude, lng: longitude });

        if (mapInstanceRef.current) {
          mapInstanceRef.current.setView([latitude, longitude], 15);

          // Add student location marker
          const studentIcon = L.divIcon({
            className: 'student-loc-pin',
            html: `
              <div style="background: #2563eb; color: white; padding: 5px 12px; border-radius: 9999px; font-weight: 700; font-size: 11px; box-shadow: 0 4px 14px rgba(37,99,235,0.6); display: flex; align-items: center; gap: 6px; border: 2px solid white;">
                <span style="width: 8px; height: 8px; border-radius: 50%; background: #93c5fd; display: inline-block; animation: pulse 1.5s infinite;"></span>
                <span>My Location</span>
              </div>
            `,
          });
          L.marker([latitude, longitude], { icon: studentIcon }).addTo(mapInstanceRef.current);
        }
      },
      (error) => {
        console.warn('Geolocation denied or unavailable', error);
      }
    );
  };

  // Focus on a specific property when clicked from drawer or cards
  const handleFocusProperty = (property: Property) => {
    setActivePropertyPreview(property);
    onSelectProperty(property);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([property.lat, property.lng], 16, { animate: true });
    }
  };

  return (
    <div className="relative w-full h-full min-h-[560px] bg-slate-100 rounded-xl overflow-hidden border border-slate-200 shadow-sm flex flex-col">
      
      {/* 1. TOP INTERACTIVE FILTER TOOLBAR */}
      <div className="bg-white/95 backdrop-blur-md border-b border-slate-200 px-3 py-2.5 z-20 flex flex-wrap items-center justify-between gap-2.5">
        
        {/* Category Filter Pills (All, PG, Flat/Room, Hostel) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          <button
            onClick={() => setTypeFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
              typeFilter === 'all'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <span>All Types</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${typeFilter === 'all' ? 'bg-slate-700 text-white' : 'bg-slate-200 text-slate-700'}`}>
              {typeCounts.all}
            </span>
          </button>

          <button
            onClick={() => setTypeFilter('pg')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
              typeFilter === 'pg'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200'
            }`}
          >
            <span>🏡 PGs (Paying Guest)</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${typeFilter === 'pg' ? 'bg-blue-700 text-white' : 'bg-blue-200/80 text-blue-900'}`}>
              {typeCounts.pg}
            </span>
          </button>

          <button
            onClick={() => setTypeFilter('flat')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
              typeFilter === 'flat'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200'
            }`}
          >
            <span>🏢 Student Flats</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${typeFilter === 'flat' ? 'bg-emerald-700 text-white' : 'bg-emerald-200/80 text-emerald-900'}`}>
              {typeCounts.flat}
            </span>
          </button>

          <button
            onClick={() => setTypeFilter('hostel')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
              typeFilter === 'hostel'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200'
            }`}
          >
            <span>🛏️ Hostels</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${typeFilter === 'hostel' ? 'bg-purple-700 text-white' : 'bg-purple-200/80 text-purple-900'}`}>
              {typeCounts.hostel}
            </span>
          </button>

          <button
            onClick={() => setTypeFilter('room')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
              typeFilter === 'room'
                ? 'bg-teal-600 text-white shadow-xs'
                : 'bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200'
            }`}
          >
            <span>🚪 Single Rooms</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${typeFilter === 'room' ? 'bg-teal-700 text-white' : 'bg-teal-200/80 text-teal-900'}`}>
              {typeCounts.room}
            </span>
          </button>
        </div>

        {/* Secondary Filters & Action Controls */}
        <div className="flex items-center gap-2">
          
          {/* Quick University / Campus Selector */}
          <div className="relative">
            <select
              value={selectedCampus}
              onChange={(e) => setSelectedCampus(e.target.value)}
              className="bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-800 text-xs font-semibold rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="all">🎓 All Campus Hubs</option>
              {campusList.map((c) => (
                <option key={c.name} value={c.name}>
                  🎓 Near {c.name} ({c.propertyCount})
                </option>
              ))}
            </select>
          </div>

          {/* Within 1km Walk Filter */}
          <button
            onClick={() => setMaxDistanceKm(maxDistanceKm === 1.0 ? null : 1.0)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1 border ${
              maxDistanceKm === 1.0
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
            }`}
            title="Show stays within 1 km walk from university"
          >
            <span>🚶 &le; 1 km</span>
          </button>

          {/* Meals Included Toggle */}
          <button
            onClick={() => setFoodOnly(!foodOnly)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1 border ${
              foodOnly
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
            }`}
            title="Show stays with food/mess included"
          >
            <UtensilsCrossed className="w-3 h-3" />
            <span className="hidden sm:inline">Food</span>
          </button>

          {/* Pin & List Mode Toggle */}
          <button
            onClick={() => setPinModeActive(!pinModeActive)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 border ${
              pinModeActive
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs ring-2 ring-blue-300'
                : 'bg-blue-50 hover:bg-blue-100 text-blue-800 border-blue-200'
            }`}
            title="Click any location on the map to list a PG, flat, hostel, or room at that spot"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{pinModeActive ? 'Click Map Spot...' : 'Pin & List Property'}</span>
            <span className="sm:hidden">List</span>
          </button>

          {/* Locate Me */}
          <button
            onClick={handleLocateMe}
            className="bg-white hover:bg-slate-50 text-slate-700 hover:text-blue-600 text-xs font-semibold px-2.5 py-1.5 rounded-lg shadow-xs flex items-center gap-1.5 border border-slate-200 transition-colors cursor-pointer"
            title="Center around my GPS location"
          >
            <Navigation className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden md:inline">Near Me</span>
          </button>

          {/* Toggle Nearby List Drawer */}
          <button
            onClick={() => setIsDrawerOpen(!isDrawerOpen)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 border ${
              isDrawerOpen
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
            }`}
            title="Toggle nearby properties list"
          >
            <List className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">List ({displayedProperties.length})</span>
          </button>
        </div>
      </div>

      {/* 2. MAP CANVAS + SIDE DRAWER CONTAINER */}
      <div className="relative flex-1 w-full overflow-hidden flex">
        
        {/* Leaflet Map DOM Element */}
        <div 
          ref={mapContainerRef} 
          className={`flex-1 w-full h-full ${pinModeActive ? 'cursor-crosshair' : ''}`} 
        />

        {/* Interactive Click-to-List Map Hint Badge */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 pointer-events-auto bg-slate-900/90 text-white backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-medium shadow-lg border border-slate-700/60 flex items-center gap-2 transition-all">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Click anywhere on map to list property</span>
          {pinModeActive && (
            <span className="text-[10px] bg-blue-600 text-white font-bold px-2 py-0.5 rounded-full animate-bounce">
              Pin Mode Active
            </span>
          )}
        </div>

        {/* Floating Map Legend (Top Right) */}
        <div className="absolute top-3 right-3 z-20 bg-white/95 backdrop-blur-md p-2.5 rounded-lg border border-slate-200 text-[11px] font-medium text-slate-700 shadow-sm hidden md:flex flex-col gap-1.5 pointer-events-auto">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Map Legend</div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-blue-600 inline-block border border-white" />
            <span>🏡 PG (Paying Guest)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-600 inline-block border border-white" />
            <span>🏢 Student Flat</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-purple-600 inline-block border border-white" />
            <span>🛏️ Student Hostel</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-teal-600 inline-block border border-white" />
            <span>🚪 Single Room</span>
          </div>
          <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
            <span className="w-3 h-3 rounded-full bg-slate-900 border border-amber-400 inline-block" />
            <span>🎓 University Campus</span>
          </div>
        </div>

        {/* 3. COLLAPSIBLE NEARBY STAYS DRAWER (Left Side) */}
        {isDrawerOpen && (
          <div className="absolute top-3 left-3 bottom-3 w-80 sm:w-96 z-20 bg-white/95 backdrop-blur-md rounded-xl border border-slate-200 shadow-xl flex flex-col overflow-hidden pointer-events-auto transition-all animate-in slide-in-from-left-4 duration-200">
            
            {/* Drawer Header */}
            <div className="p-3 border-b border-slate-200 flex items-center justify-between bg-slate-50/80">
              <div>
                <h3 className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-blue-600" />
                  Nearby Available Stays ({displayedProperties.length})
                </h3>
                <p className="text-[10px] text-slate-500 font-medium">
                  {selectedCampus !== 'all' ? `Near ${selectedCampus}` : 'Sorted by campus proximity'}
                </p>
              </div>
              <button
                onClick={() => setIsDrawerOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
                title="Hide List"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Property Cards Scrollable List */}
            <div className="flex-1 overflow-y-auto p-2 space-y-2">
              {displayedProperties.length === 0 ? (
                <div className="py-12 text-center text-slate-500 space-y-2">
                  <Compass className="w-8 h-8 mx-auto text-slate-300" />
                  <p className="text-xs font-semibold text-slate-700">No Accommodations Found</p>
                  <p className="text-[11px] text-slate-400">Try adjusting the type or distance filters.</p>
                  <button
                    onClick={() => {
                      setTypeFilter('all');
                      setMaxDistanceKm(null);
                      setFoodOnly(false);
                      setAcOnly(false);
                      setSelectedCampus('all');
                    }}
                    className="text-xs font-bold text-blue-600 hover:underline pt-1 block mx-auto"
                  >
                    Reset Map Filters
                  </button>
                </div>
              ) : (
                displayedProperties.map((p) => {
                  const isSelected = activePropertyPreview?.id === p.id;
                  const distToUser = userCoords
                    ? calculateDistance(userCoords.lat, userCoords.lng, p.lat, p.lng)
                    : null;

                  return (
                    <div
                      key={p.id}
                      onClick={() => handleFocusProperty(p)}
                      className={`p-2.5 rounded-lg border transition-all cursor-pointer flex gap-3 ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50/70 ring-1 ring-blue-600'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                      }`}
                    >
                      <img
                        src={p.images[0]}
                        alt={p.title}
                        referrerPolicy="no-referrer"
                        className="w-18 h-18 rounded-md object-cover shrink-0 border border-slate-100"
                      />

                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-1">
                            <span className={`text-[9px] font-bold uppercase px-1.5 py-0.2 rounded border ${
                              p.type === 'pg'
                                ? 'bg-blue-50 text-blue-700 border-blue-200'
                                : p.type === 'flat'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : p.type === 'hostel'
                                ? 'bg-purple-50 text-purple-700 border-purple-200'
                                : 'bg-teal-50 text-teal-700 border-teal-200'
                            }`}>
                              {p.type.toUpperCase()} • {p.gender}
                            </span>
                            <span className="text-[10px] font-bold text-emerald-700">
                              {p.availableBeds} beds
                            </span>
                          </div>

                          <h4 className="font-bold text-xs text-slate-900 truncate mt-0.5">
                            {p.title}
                          </h4>

                          {p.nearestUniversities?.[0] && (
                            <p className="text-[10px] text-slate-500 truncate flex items-center gap-1 mt-0.5">
                              <Navigation className="w-2.5 h-2.5 text-blue-600 shrink-0" />
                              <span>
                                {p.nearestUniversities[0].distanceKm} km ({p.nearestUniversities[0].commuteMinutesWalk}m walk) to{' '}
                                {p.nearestUniversities[0].name.split('(')[0]}
                              </span>
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between mt-1 pt-1 border-t border-slate-100 text-[11px]">
                          <div className="flex items-baseline gap-0.5">
                            <span className="font-bold text-slate-900">
                              ₹{p.rentPerMonth.toLocaleString()}
                            </span>
                            <span className="text-[9px] text-slate-400">/mo</span>
                          </div>

                          {distToUser && (
                            <span className="text-[10px] text-blue-600 font-semibold">
                              {distToUser} km from you
                            </span>
                          )}

                          <span className="text-[10px] font-semibold text-blue-600 flex items-center gap-0.5">
                            <span>Pin Map</span>
                            <ChevronRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* 4. SELECTED PROPERTY FLOATING PREVIEW CARD (Bottom Right) */}
        {activePropertyPreview && (
          <div className="absolute bottom-3 right-3 left-3 sm:left-auto sm:w-[410px] z-30 pointer-events-auto animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="bg-white rounded-xl shadow-xl border border-slate-200 p-3.5 flex flex-col gap-2.5">
              
              {/* Header with thumbnail, title & close */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={activePropertyPreview.images[0]}
                    alt={activePropertyPreview.title}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-lg object-cover shrink-0 border border-slate-100"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[9px] font-bold uppercase px-1.5 py-0.2 rounded border ${
                        activePropertyPreview.type === 'pg'
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : activePropertyPreview.type === 'flat'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : activePropertyPreview.type === 'hostel'
                          ? 'bg-purple-50 text-purple-700 border-purple-200'
                          : 'bg-teal-50 text-teal-700 border-teal-200'
                      }`}>
                        {activePropertyPreview.type.toUpperCase()} • {activePropertyPreview.gender}
                      </span>

                      {activePropertyPreview.verifiedStudentBadge && (
                        <span className="bg-emerald-50 text-emerald-800 text-[9px] font-bold px-1.5 py-0.2 rounded border border-emerald-200 flex items-center gap-0.5">
                          <ShieldCheck className="w-2.5 h-2.5 text-emerald-600" />
                          Verified
                        </span>
                      )}
                    </div>

                    <h4 className="font-bold text-xs text-slate-900 truncate mt-0.5">
                      {activePropertyPreview.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 font-normal truncate">
                      {activePropertyPreview.address || `${activePropertyPreview.area}, ${activePropertyPreview.city}`}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setActivePropertyPreview(null)}
                  className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Campus walking distance badge */}
              {activePropertyPreview.nearestUniversities?.[0] && (
                <div className="flex items-center justify-between text-xs text-blue-900 bg-blue-50 px-2.5 py-1.5 rounded-lg border border-blue-100">
                  <div className="flex items-center gap-1.5 truncate">
                    <Navigation className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span className="font-semibold truncate">
                      {activePropertyPreview.nearestUniversities[0].distanceKm} km from {activePropertyPreview.nearestUniversities[0].name.split('(')[0]}
                    </span>
                  </div>
                  <span className="text-[11px] text-blue-700 font-bold shrink-0 ml-1">
                    {activePropertyPreview.nearestUniversities[0].commuteMinutesWalk}m walk
                  </span>
                </div>
              )}

              {/* Food & Amenities Badges */}
              <div className="flex items-center gap-2 text-[11px] text-slate-600">
                <span className="px-2 py-0.5 rounded bg-slate-100 font-medium">
                  {activePropertyPreview.mealPlan.included ? '🥗 Meals Included' : '🍳 Self Kitchen'}
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-100 font-medium">
                  {activePropertyPreview.houseRules.curfew}
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-100 font-medium">
                  {activePropertyPreview.sharingOptions.map(s => s.replace('_', ' ')).join(', ')}
                </span>
              </div>

              {/* Price, WhatsApp & Action Buttons */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 gap-2">
                <div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-base font-bold text-slate-900">
                      ₹{activePropertyPreview.rentPerMonth.toLocaleString()}
                    </span>
                    <span className="text-xs text-slate-400">/mo</span>
                  </div>
                  <span className="text-[10px] text-emerald-600 font-bold block">
                    {activePropertyPreview.availableBeds} beds available
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <a
                    href={`https://wa.me/${activePropertyPreview.owner.whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                      `Hi ${activePropertyPreview.owner.name}, I found ${activePropertyPreview.title} on CampusNest map and would like to inquire about bed availability.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer shadow-xs"
                    title="Direct WhatsApp Landlord"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                  </a>

                  <button
                    onClick={() => onScheduleVisit(activePropertyPreview)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors cursor-pointer"
                  >
                    Tour
                  </button>

                  <button
                    onClick={() => onSelectProperty(activePropertyPreview)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors cursor-pointer"
                  >
                    Details
                  </button>

                  <button
                    onClick={() => onBookProperty(activePropertyPreview)}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors cursor-pointer"
                  >
                    Book Bed
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 5. CLICKED LOCATION LISTING PROMPT CARD (Bottom Center) */}
        {clickedLocation && !activePropertyPreview && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 w-[94%] sm:w-auto sm:min-w-[420px] max-w-lg bg-white/95 backdrop-blur-md rounded-2xl p-4 border border-blue-300 shadow-2xl animate-in fade-in slide-in-from-bottom-3 duration-200 pointer-events-auto">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-md">
                  <PlusCircle className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-sm text-slate-900">List Property at this Location</h4>
                    <span className="text-[10px] font-extrabold uppercase bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                      GPS Selected
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium mt-0.5">
                    {clickedLocation.area} • <span className="font-mono text-slate-700">{clickedLocation.lat.toFixed(4)}, {clickedLocation.lng.toFixed(4)}</span>
                  </p>
                  {clickedLocation.nearestUnivName && (
                    <p className="text-[11px] text-amber-700 font-semibold mt-0.5 flex items-center gap-1">
                      <span>🎓</span> {clickedLocation.nearestUnivDistKm} km from {clickedLocation.nearestUnivName}
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={() => setClickedLocation(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
                title="Dismiss selection"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-500 font-medium hidden sm:inline">
                Pinpointed on map: PG, Student Flat, Hostel or Room
              </span>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  onClick={() => setClickedLocation(null)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (onListPropertyAtLocation) {
                      onListPropertyAtLocation({
                        lat: clickedLocation.lat,
                        lng: clickedLocation.lng,
                        city: clickedLocation.city,
                        area: clickedLocation.area,
                        collegeName: clickedLocation.nearestUnivName,
                        collegeDistance: clickedLocation.nearestUnivDistKm,
                      });
                    }
                    setClickedLocation(null);
                  }}
                  className="flex-1 sm:flex-none px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-blue-600/30 transition-all cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  List Property Here
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
