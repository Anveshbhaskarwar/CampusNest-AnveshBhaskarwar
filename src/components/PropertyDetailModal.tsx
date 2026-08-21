import React, { useState } from 'react';
import { 
  X, MapPin, ShieldCheck, Heart, Share2, UtensilsCrossed, Wifi, AirVent, Clock, 
  Phone, MessageSquare, CheckCircle2, Navigation, AlertCircle, Calendar, Sparkles, 
  ExternalLink, UserCheck, Droplets, Zap, Shirt, BookOpen, Bath, ArrowUpDown, ChevronLeft, ChevronRight
} from 'lucide-react';
import { Property, Amenity } from '../types';
import { AMENITIES_LIST } from '../data/mockData';

interface PropertyDetailModalProps {
  property: Property | null;
  onClose: () => void;
  onBook: (property: Property) => void;
  onScheduleVisit: (property: Property) => void;
  onContactOwner: (property: Property) => void;
  isSaved?: boolean;
  onToggleSave?: (propertyId: string) => void;
}

export const PropertyDetailModal: React.FC<PropertyDetailModalProps> = ({
  property,
  onClose,
  onBook,
  onScheduleVisit,
  onContactOwner,
  isSaved = false,
  onToggleSave,
}) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'overview' | 'amenities' | 'meals' | 'rules' | 'location'>('overview');
  const [copiedLink, setCopiedLink] = useState(false);

  if (!property) return null;

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const getAmenityDetails = (amenityId: string): Amenity | undefined => {
    return AMENITIES_LIST.find((a) => a.id === amenityId);
  };

  const getSharingName = (sharing: string) => {
    switch (sharing) {
      case 'single':
        return 'Single Private Room';
      case 'double':
        return '2-Sharing Room';
      case 'triple':
        return '3-Sharing Room';
      case 'entire_flat':
        return 'Full Flat Rental';
      default:
        return sharing;
    }
  };

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${property.title} ${property.address} ${property.city}`
  )}`;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 md:p-6 animate-in fade-in duration-200">
      <div 
        className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] border border-slate-200 my-auto relative animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white/90 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-blue-600 text-white">
              {property.type.toUpperCase()}
            </span>
            <span className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-100 text-slate-700 capitalize">
              {property.gender}
            </span>
            {property.verifiedStudentBadge && (
              <span className="text-xs font-bold px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 flex items-center gap-1 border border-emerald-200">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Verified Campus Stay
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer relative"
              title="Share listing"
            >
              <Share2 className="w-4 h-4" />
              {copiedLink && (
                <span className="absolute -bottom-7 right-0 text-[10px] bg-slate-900 text-white px-2 py-0.5 rounded shadow-md whitespace-nowrap">
                  Link Copied!
                </span>
              )}
            </button>

            {onToggleSave && (
              <button
                onClick={() => onToggleSave(property.id)}
                className="p-2 rounded-lg text-slate-600 hover:text-rose-600 hover:bg-slate-100 transition-colors cursor-pointer"
                title="Save accommodation"
              >
                <Heart
                  className={`w-4 h-4 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`}
                />
              </button>
            )}

            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto flex-1 p-4 sm:p-6 space-y-6">
          
          {/* Main Photo Gallery */}
          <div className="space-y-2">
            <div className="relative aspect-16/9 sm:aspect-21/9 w-full rounded-xl overflow-hidden bg-slate-900 shadow-sm">
              <img
                src={property.images[activeImageIndex] || property.images[0]}
                alt={property.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />

              {/* Prev / Next buttons */}
              {property.images.length > 1 && (
                <>
                  <button
                    onClick={() => setActiveImageIndex((prev) => (prev === 0 ? property.images.length - 1 : prev - 1))}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center shadow-md transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setActiveImageIndex((prev) => (prev === property.images.length - 1 ? 0 : prev + 1))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center shadow-md transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}

              <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-xs text-white text-xs font-semibold px-2.5 py-1 rounded">
                Photo {activeImageIndex + 1} of {property.images.length}
              </div>
            </div>

            {/* Thumbnail Strip */}
            {property.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {property.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative w-20 h-14 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                      activeImageIndex === idx ? 'border-blue-600 ring-2 ring-blue-600/30' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt={`Thumb ${idx}`} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title & Proximity Summary */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  {property.title}
                </h2>
                <p className="text-sm text-slate-600 mt-1 flex items-center gap-1 font-medium">
                  <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>{property.address}, {property.area}, {property.city} - {property.pincode}</span>
                </p>
              </div>

              {/* Rent & Deposit Badge */}
              <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl text-left sm:text-right shrink-0">
                <div className="flex items-baseline sm:justify-end gap-1">
                  <span className="text-2xl font-bold text-blue-600">
                    ₹{property.rentPerMonth.toLocaleString()}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">/ month</span>
                </div>
                <div className="text-[11px] text-slate-600 font-medium mt-0.5">
                  Security Deposit: <strong>₹{property.securityDeposit.toLocaleString()}</strong> (Refundable)
                </div>
              </div>
            </div>

            {/* Nearest College Commute Radar */}
            {property.nearestUniversities && property.nearestUniversities.length > 0 && (
              <div className="mt-4 bg-blue-50/70 border border-blue-100 rounded-xl p-3.5">
                <span className="text-xs font-bold text-blue-900 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                  <Navigation className="w-3.5 h-3.5 text-blue-600" />
                  Nearby Colleges & Commute Times
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {property.nearestUniversities.map((u, idx) => (
                    <div key={idx} className="bg-white rounded-lg p-2.5 border border-blue-100 shadow-xs">
                      <div className="text-xs font-bold text-slate-800 line-clamp-1">{u.name}</div>
                      <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-1 font-medium">
                        <span className="text-blue-600 font-bold">{u.distanceKm} km away</span>
                        <span>🚶 {u.commuteMinutesWalk} mins walk</span>
                        <span>🚌 {u.commuteMinutesBus} mins bus</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Navigation Sub-Tabs */}
          <div className="border-b border-slate-200 flex items-center gap-4 text-xs font-bold">
            <button
              onClick={() => setActiveTab('overview')}
              className={`pb-2 border-b-2 cursor-pointer transition-colors ${
                activeTab === 'overview' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              Overview & Beds
            </button>
            <button
              onClick={() => setActiveTab('amenities')}
              className={`pb-2 border-b-2 cursor-pointer transition-colors ${
                activeTab === 'amenities' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              Amenities ({property.amenities.length})
            </button>
            <button
              onClick={() => setActiveTab('meals')}
              className={`pb-2 border-b-2 cursor-pointer transition-colors ${
                activeTab === 'meals' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              Food & Meal Plan
            </button>
            <button
              onClick={() => setActiveTab('rules')}
              className={`pb-2 border-b-2 cursor-pointer transition-colors ${
                activeTab === 'rules' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              Curfew & House Rules
            </button>
            <button
              onClick={() => setActiveTab('location')}
              className={`pb-2 border-b-2 cursor-pointer transition-colors ${
                activeTab === 'location' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              Location & Map
            </button>
          </div>

          {/* Tab 1: Overview */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* About description */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-2">About this Student Accommodation</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                  {property.description}
                </p>
              </div>

              {/* Available Room Sharing Options */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-3">Available Room Options & Sharing</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {property.sharingOptions.map((opt, idx) => (
                    <div key={idx} className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/50">
                      <span className="text-xs font-bold text-slate-900 block">{getSharingName(opt)}</span>
                      <span className="text-xs text-blue-600 font-bold block mt-1">
                        ₹{property.rentPerMonth.toLocaleString()} / mo
                      </span>
                      <span className="text-[11px] text-slate-500 font-medium mt-1 block">
                        Furnished with Bed, Mattress & Study Table
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Essential Terms */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-500 font-semibold block">Available From</span>
                  <strong className="text-slate-900 font-bold">{property.availableFrom}</strong>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold block">Available Beds</span>
                  <strong className="text-emerald-600 font-bold">{property.availableBeds} of {property.totalBeds}</strong>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold block">Notice Period</span>
                  <strong className="text-slate-900 font-bold">{property.houseRules.noticePeriodDays} Days</strong>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold block">Transit Station</span>
                  <strong className="text-slate-900 font-bold line-clamp-1">{property.nearestTransit}</strong>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Amenities */}
          {activeTab === 'amenities' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Included Student Amenities</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {property.amenities.map((amenityId) => {
                  const item = getAmenityDetails(amenityId);
                  if (!item) return null;
                  return (
                    <div key={amenityId} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      </div>
                      <span className="text-xs font-bold text-slate-800">{item.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tab 3: Meals */}
          {activeTab === 'meals' && (
            <div className="space-y-4 bg-amber-50/50 border border-amber-200 rounded-xl p-5">
              <div className="flex items-center gap-2">
                <UtensilsCrossed className="w-5 h-5 text-amber-600" />
                <h3 className="text-sm font-bold text-slate-900">Food & Mess Facilities</h3>
              </div>

              {property.mealPlan.included ? (
                <div className="space-y-3 text-xs sm:text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">Diet Type:</span>
                    <span className="bg-amber-100 text-amber-900 px-2 py-0.5 rounded font-bold capitalize">
                      {property.mealPlan.type === 'veg_only' ? '100% Pure Vegetarian' : 'Vegetarian & Non-Vegetarian'}
                    </span>
                  </div>

                  {property.mealPlan.mealsProvided && (
                    <div>
                      <span className="font-bold text-slate-900 block mb-1">Daily Schedule:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {property.mealPlan.mealsProvided.map((m, idx) => (
                          <span key={idx} className="bg-white border border-amber-200 text-slate-800 px-2.5 py-1 rounded-lg text-xs font-semibold shadow-xs">
                            🍽️ {m}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {property.mealPlan.menuHighlights && (
                    <div className="mt-3 bg-white p-3.5 rounded-lg border border-amber-200">
                      <strong className="text-xs font-bold text-slate-900 block mb-1">Sample Menu Highlights:</strong>
                      <p className="text-xs text-slate-700 leading-relaxed font-medium">
                        {property.mealPlan.menuHighlights}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-xs text-slate-700 bg-white p-4 rounded-lg border border-slate-200">
                  <p className="font-semibold mb-1">Mess not included in monthly rent.</p>
                  <p>{property.mealPlan.menuHighlights || 'A shared modular kitchen with gas stove, induction, and refrigerator is available for self-cooking. Tiffin delivery services deliver directly to the door.'}</p>
                </div>
              )}
            </div>
          )}

          {/* Tab 4: Rules & Curfew */}
          {activeTab === 'rules' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Curfew Timings & House Guidelines</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="font-bold text-slate-800 flex items-center gap-1.5 mb-1">
                    <Clock className="w-4 h-4 text-blue-600" />
                    Curfew Timing
                  </span>
                  <p className="text-slate-600 font-medium">{property.houseRules.curfew}</p>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="font-bold text-slate-800 flex items-center gap-1.5 mb-1">
                    <UserCheck className="w-4 h-4 text-blue-600" />
                    Guest Policy
                  </span>
                  <p className="text-slate-600 font-medium">{property.houseRules.guestPolicy}</p>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="font-bold text-slate-800 flex items-center gap-1.5 mb-1">
                    <AlertCircle className="w-4 h-4 text-blue-600" />
                    Notice Period
                  </span>
                  <p className="text-slate-600 font-medium">{property.houseRules.noticePeriodDays} days advance notice before checkout</p>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="font-bold text-slate-800 flex items-center gap-1.5 mb-1">
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                    Smoking & Alcohol
                  </span>
                  <p className="text-slate-600 font-medium">
                    {property.houseRules.smokingAllowed ? 'Smoking allowed in designated balconies' : 'Strictly Non-Smoking property'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Tab 5: Location */}
          {activeTab === 'location' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Property Location & Directions</h3>
                  <p className="text-xs text-slate-600">{property.address}, {property.area}, {property.city}</p>
                </div>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-lg transition-colors border border-blue-100"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open in Google Maps</span>
                </a>
              </div>

              {/* Safety & Transit Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                  <span className="font-bold text-emerald-900 block mb-1">Student Safety Score: {property.safetyRating}/5.0</span>
                  <span className="text-emerald-800 font-medium">Well-lit student street with 24/7 CCTV surveillance and active security personnel.</span>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <span className="font-bold text-slate-900 block mb-1">Public Transit Access</span>
                  <span className="text-slate-600 font-medium">{property.nearestTransit}</span>
                </div>
              </div>
            </div>
          )}

          {/* Verified Owner / Warden Contact Box */}
          <div className="bg-slate-900 text-white rounded-xl p-5 shadow-sm border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-lg shrink-0">
                {property.owner.name.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-base">{property.owner.name}</h4>
                  {property.owner.isVerified && (
                    <span className="bg-emerald-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                      Verified {property.owner.role}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 mt-0.5 font-medium">
                  {property.owner.role} • Responds {property.owner.responseTime} • Speaks {property.owner.languages.join(', ')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={() => onContactOwner(property)}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>WhatsApp Owner</span>
              </button>

              <a
                href={`tel:${property.owner.phone}`}
                className="flex items-center justify-center p-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                title="Call Owner Directly"
              >
                <Phone className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Modal Sticky Bottom Action Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-200 bg-white/95 backdrop-blur-md flex items-center justify-between gap-3 sticky bottom-0 z-30">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-bold text-blue-600">
                ₹{property.rentPerMonth.toLocaleString()}
              </span>
              <span className="text-xs text-slate-400 font-medium">/mo</span>
            </div>
            <span className="text-[11px] text-emerald-600 font-semibold">
              Token to reserve: ₹1,000 (Adjustable in Rent)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onScheduleVisit(property)}
              className="px-4 py-2.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 transition-colors cursor-pointer"
            >
              Schedule Tour
            </button>

            <button
              onClick={() => onBook(property)}
              className="px-5 py-2.5 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all cursor-pointer"
            >
              Book & Reserve Bed
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
