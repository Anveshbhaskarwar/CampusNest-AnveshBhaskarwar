import React, { useState } from 'react';
import { Heart, MapPin, ShieldCheck, UtensilsCrossed, Wifi, AirVent, Clock, Phone, MessageSquare, ChevronRight, Sparkles, Navigation } from 'lucide-react';
import { Property } from '../types';

interface PropertyCardProps {
  property: Property;
  onSelect: (property: Property) => void;
  onBook: (property: Property) => void;
  onScheduleVisit: (property: Property) => void;
  onContactOwner: (property: Property) => void;
  isSaved?: boolean;
  onToggleSave?: (propertyId: string) => void;
  isSelected?: boolean;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  onSelect,
  onBook,
  onScheduleVisit,
  onContactOwner,
  isSaved = false,
  onToggleSave,
  isSelected = false,
}) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const nearestUniv = property.nearestUniversities?.[0];

  const getGenderBadge = (gender: Property['gender']) => {
    switch (gender) {
      case 'girls':
        return { text: 'Girls Only', bg: 'bg-rose-50 text-rose-700 border-rose-200' };
      case 'boys':
        return { text: 'Boys Only', bg: 'bg-blue-50 text-blue-700 border-blue-200' };
      case 'co-ed':
      default:
        return { text: 'Co-ed / Unisex', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    }
  };

  const getTypeBadge = (type: Property['type']) => {
    switch (type) {
      case 'pg':
        return 'Student PG';
      case 'flat':
        return 'Student Flat';
      case 'hostel':
        return 'Hostel';
      case 'room':
        return 'Private Room';
    }
  };

  const genderBadge = getGenderBadge(property.gender);

  return (
    <div
      id={`property-card-${property.id}`}
      className={`group bg-white rounded-xl border transition-all duration-200 overflow-hidden flex flex-col hover:shadow-md hover:border-blue-300 relative ${
        isSelected ? 'ring-2 ring-blue-600 border-blue-600 shadow-md' : 'border-slate-200 shadow-xs'
      }`}
    >
      {/* Image Gallery Header */}
      <div className="relative aspect-16/10 w-full overflow-hidden bg-slate-100">
        <img
          src={property.images[activeImageIndex] || property.images[0]}
          alt={property.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Gradient overlay for badges */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-black/20 pointer-events-none" />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-auto">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="bg-emerald-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wide shadow-xs">
              Available
            </span>
            <span className="bg-slate-900/90 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase">
              {getTypeBadge(property.type)}
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border backdrop-blur-xs bg-white/95 ${genderBadge.bg}`}>
              {genderBadge.text}
            </span>
          </div>

          {/* Save / Favorite Button */}
          {onToggleSave && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleSave(property.id);
              }}
              className="w-7 h-7 rounded-full bg-white/90 backdrop-blur-xs hover:bg-white text-slate-700 hover:text-rose-600 flex items-center justify-center shadow-sm transition-all cursor-pointer"
              title={isSaved ? 'Remove from saved' : 'Save accommodation'}
            >
              <Heart
                className={`w-3.5 h-3.5 transition-colors ${
                  isSaved ? 'fill-rose-500 text-rose-500' : 'text-slate-600'
                }`}
              />
            </button>
          )}
        </div>

        {/* Image pagination dots */}
        {property.images.length > 1 && (
          <div className="absolute bottom-2 left-2.5 flex items-center gap-1">
            {property.images.slice(0, 4).map((_, idx) => (
              <button
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveImageIndex(idx);
                }}
                className={`w-1.5 h-1.5 rounded-full transition-all cursor-pointer ${
                  activeImageIndex === idx ? 'w-3.5 bg-blue-500' : 'bg-white/70 hover:bg-white'
                }`}
              />
            ))}
          </div>
        )}

        {/* Verified Badge on Bottom Right of Image */}
        {property.verifiedStudentBadge && (
          <div className="absolute bottom-2 right-2.5 bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 shadow-xs">
            <ShieldCheck className="w-3 h-3" />
            Verified Listing
          </div>
        )}
      </div>

      {/* Card Content Area */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Nearest Campus Distance Banner */}
          {nearestUniv && (
            <div className="flex items-center gap-1.5 text-xs text-blue-700 font-semibold bg-blue-50/80 px-2.5 py-1 rounded-lg mb-2">
              <Navigation className="w-3.5 h-3.5 shrink-0 text-blue-600" />
              <span className="truncate">
                <strong>{nearestUniv.distanceKm} km</strong> from {nearestUniv.name}
              </span>
              <span className="text-[10px] text-blue-500 shrink-0 font-medium">
                ({nearestUniv.commuteMinutesWalk}m walk)
              </span>
            </div>
          )}

          {/* Title & Tagline */}
          <div className="cursor-pointer" onClick={() => onSelect(property)}>
            <h3 className="font-bold text-base text-slate-800 line-clamp-1 group-hover:text-blue-600 transition-colors">
              {property.title}
            </h3>
            <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
              {property.tagline || property.description}
            </p>
          </div>

          {/* Location details */}
          <div className="flex items-center gap-1 text-xs text-slate-500 mt-2">
            <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span className="truncate font-medium">{property.area}, {property.city}</span>
            <span className="text-slate-300">•</span>
            <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded text-[10px] font-bold">
              ★ {property.rating} ({property.totalReviews})
            </span>
          </div>

          {/* Student Amenities & Features Quick Row */}
          <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-slate-100 flex-wrap text-xs text-slate-600 font-medium">
            {property.mealPlan.included ? (
              <span className="flex items-center gap-1 text-blue-800 bg-blue-50 px-2 py-0.5 rounded text-[10px] font-semibold border border-blue-100">
                <UtensilsCrossed className="w-3 h-3 text-blue-600" />
                Meals Included
              </span>
            ) : (
              <span className="flex items-center gap-1 text-slate-600 bg-slate-100 px-2 py-0.5 rounded text-[10px]">
                Self Kitchen
              </span>
            )}

            <span className="flex items-center gap-1 text-slate-700 bg-slate-100 px-2 py-0.5 rounded text-[10px]">
              <Wifi className="w-3 h-3 text-slate-500" />
              WiFi
            </span>

            {property.amenities.includes('ac') && (
              <span className="flex items-center gap-1 text-slate-700 bg-slate-100 px-2 py-0.5 rounded text-[10px]">
                <AirVent className="w-3 h-3 text-slate-500" />
                AC
              </span>
            )}

            <span className={`flex items-center gap-1 text-[10px] px-2 py-0.5 rounded font-semibold ${
              property.houseRules.curfew.toLowerCase().includes('no curfew')
                ? 'bg-emerald-50 text-emerald-800'
                : 'bg-slate-100 text-slate-700'
            }`}>
              <Clock className="w-3 h-3" />
              {property.houseRules.curfew.includes('No Curfew') ? 'No Curfew' : property.houseRules.curfew}
            </span>
          </div>
        </div>

        {/* Pricing and Action Footer */}
        <div className="mt-4 pt-3 border-t border-slate-100">
          <div className="flex items-baseline justify-between mb-3">
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-bold text-blue-600">
                  ₹{property.rentPerMonth.toLocaleString()}
                </span>
                <span className="text-xs text-slate-400 font-medium">/ month</span>
              </div>
              <span className="text-[10px] text-slate-500 font-medium block">
                {property.maintenanceIncluded ? 'Includes Maintenance' : '+ Minimal bills'} • 0 Brokerage
              </span>
            </div>

            <div className="text-right">
              <span className="inline-block text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                {property.availableBeds} beds left
              </span>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onContactOwner(property)}
              className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 transition-colors cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-600" />
              <span>Contact</span>
            </button>

            <button
              onClick={() => onSelect(property)}
              className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all cursor-pointer"
            >
              <span>View & Book</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

