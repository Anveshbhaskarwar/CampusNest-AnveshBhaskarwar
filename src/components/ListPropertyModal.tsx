import React, { useState } from 'react';
import { X, Sparkles, Home, MapPin, DollarSign, UserCheck, UtensilsCrossed, Shield, PlusCircle, CheckCircle2, Image as ImageIcon, Loader2 } from 'lucide-react';
import { Property, PropertyType, GenderSuitability, RoomSharing } from '../types';
import { AMENITIES_LIST, CITIES_LIST } from '../data/mockData';
import { CitySearchBox } from './CitySearchBox';

export interface InitialLocationData {
  lat: number;
  lng: number;
  city?: string;
  area?: string;
  address?: string;
  collegeName?: string;
  collegeDistance?: number;
}

interface ListPropertyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddProperty: (newProp: Property) => void;
  initialLocation?: InitialLocationData | null;
}

export const ListPropertyModal: React.FC<ListPropertyModalProps> = ({
  isOpen,
  onClose,
  onAddProperty,
  initialLocation,
}) => {
  if (!isOpen) return null;

  const [title, setTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [type, setType] = useState<PropertyType>('pg');
  const [gender, setGender] = useState<GenderSuitability>('co-ed');
  const [sharingOptions, setSharingOptions] = useState<RoomSharing[]>(['single', 'double']);
  const [rent, setRent] = useState(11000);
  const [deposit, setDeposit] = useState(12000);
  const [city, setCity] = useState(initialLocation?.city || 'Delhi');
  const [area, setArea] = useState(initialLocation?.area || '');
  const [address, setAddress] = useState(initialLocation?.address || '');
  const [collegeName, setCollegeName] = useState(initialLocation?.collegeName || '');
  const [collegeDistance, setCollegeDistance] = useState(initialLocation?.collegeDistance || 0.8);
  const [exactCoords] = useState<{ lat: number; lng: number } | null>(
    initialLocation ? { lat: initialLocation.lat, lng: initialLocation.lng } : null
  );
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(['wifi', 'food', 'ac', 'laundry', 'cctv_security', 'power_backup']);
  const [mealIncluded, setMealIncluded] = useState(true);
  const [mealType, setMealType] = useState<'veg_only' | 'veg_and_non_veg'>('veg_and_non_veg');
  const [curfew, setCurfew] = useState('11:00 PM');
  const [ownerName, setOwnerName] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerRole, setOwnerRole] = useState<'Owner' | 'Warden' | 'Property Manager'>('Owner');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80');

  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleGenerateAiDescription = async () => {
    if (!area && !city) {
      alert('Please fill in city and area first.');
      return;
    }

    setIsGeneratingAi(true);
    try {
      const res = await fetch('/api/gemini/generate-listing-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyType: type,
          area: area || 'Campus neighborhood',
          city,
          rent,
          gender,
          amenities: selectedAmenities,
          mealIncluded,
          nearestColleges: collegeName || 'Nearby University Campuses',
        }),
      });

      const data = await res.json();
      if (data.tagline) setTagline(data.tagline);
      if (data.description) setDescription(data.description);
      if (!title) {
        setTitle(`${ownerName ? ownerName + "'s" : 'Campus'} ${type.toUpperCase()} - ${area || city}`);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleAmenityToggle = (id: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Use exact GPS coordinates if clicked from map, otherwise derive based on city
    let finalLat = exactCoords ? exactCoords.lat : 28.6942;
    let finalLng = exactCoords ? exactCoords.lng : 77.2090;

    if (!exactCoords) {
      if (city === 'Bengaluru') { finalLat = 12.9352; finalLng = 77.6245; }
      else if (city === 'Pune') { finalLat = 18.5679; finalLng = 73.9143; }
      else if (city === 'Mumbai') { finalLat = 19.1254; finalLng = 72.9150; }
      else if (city === 'Kota') { finalLat = 25.1852; finalLng = 75.8324; }
      else if (city === 'Hyderabad') { finalLat = 17.4401; finalLng = 78.3489; }
      finalLat += (Math.random() - 0.5) * 0.01;
      finalLng += (Math.random() - 0.5) * 0.01;
    }

    const newProp: Property = {
      id: `prop-user-${Date.now()}`,
      title: title || `${type.toUpperCase()} in ${area || city}`,
      tagline: tagline || 'Student friendly accommodation with verified amenities',
      type,
      gender,
      sharingOptions,
      rentPerMonth: Number(rent),
      securityDeposit: Number(deposit),
      maintenanceIncluded: true,
      electricityBillExtra: false,
      address: address || `${area || 'Campus Area'}, ${city}`,
      city,
      area: area || 'Campus Area',
      pincode: '110001',
      lat: finalLat,
      lng: finalLng,
      nearestUniversities: [
        {
          name: collegeName || 'Local University Campus',
          distanceKm: Number(collegeDistance),
          commuteMinutesWalk: Math.round(Number(collegeDistance) * 12),
          commuteMinutesBus: Math.round(Number(collegeDistance) * 4),
        },
      ],
      nearestTransit: 'Metro / Main Bus Stop 400m',
      safetyRating: 4.9,
      rating: 4.8,
      totalReviews: 1,
      images: [
        imageUrl || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80',
      ],
      amenities: selectedAmenities,
      mealPlan: {
        included: mealIncluded,
        type: mealType,
        mealsProvided: mealIncluded ? ['Breakfast', 'Lunch', 'Dinner'] : [],
        menuHighlights: mealIncluded ? 'Freshly cooked home-style meals with roti, sabzi, dal, and rice' : 'Self-cooking kitchen equipped with gas and fridge',
      },
      houseRules: {
        curfew: curfew || '11:00 PM',
        guestPolicy: 'Day visitors allowed in lounge area',
        noticePeriodDays: 30,
        smokingAllowed: false,
        drinkingAllowed: false,
        petsAllowed: false,
      },
      owner: {
        name: ownerName || 'Property Caretaker',
        role: ownerRole,
        phone: ownerPhone || '+91 98765 00000',
        whatsapp: (ownerPhone || '+919876500000').replace(/\s+/g, ''),
        email: 'owner@campusnest.in',
        isVerified: true,
        responseTime: 'Under 15 mins',
        languages: ['English', 'Hindi'],
      },
      availableBeds: 4,
      totalBeds: 16,
      availableFrom: 'Immediate',
      description: description || 'Clean, comfortable student accommodation with all essential amenities and 24/7 security.',
      verifiedStudentBadge: true,
      virtualTourAvailable: true,
    };

    onAddProperty(newProp);
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div
        className="bg-white w-full max-w-2xl rounded-xl shadow-xl overflow-hidden border border-slate-200 flex flex-col my-auto relative max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50 sticky top-0 z-20">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
              Owner / Warden Portal
            </span>
            <h3 className="font-bold text-base text-slate-900 mt-1">
              List Your Student PG, Flat, or Hostel
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <div className="overflow-y-auto flex-1 p-5">
          {isSuccess ? (
            <div className="text-center py-12 space-y-3">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">
                Property Listed Successfully!
              </h4>
              <p className="text-xs text-slate-500 font-medium">
                Your accommodation is now live on the interactive map and search results.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold text-slate-800">
              
              {/* Pinned on Map Notification Banner */}
              {exactCoords && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between gap-3 text-blue-900 animate-in fade-in">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-blue-950">Pinned Map Location Active</span>
                        <span className="text-[9px] font-bold uppercase bg-blue-200 text-blue-800 px-1.5 py-0.2 rounded">
                          Exact GPS
                        </span>
                      </div>
                      <p className="text-[11px] text-blue-700 font-medium truncate">
                        GPS: {exactCoords.lat.toFixed(5)}, {exactCoords.lng.toFixed(5)} {area ? `• ${area}` : ''}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] text-blue-600 font-bold shrink-0 hidden sm:inline">
                    Location locked
                  </span>
                </div>
              )}

              {/* Type, Gender, and City */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block uppercase tracking-wider mb-1 text-[11px] text-slate-600">Accommodation Type *</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-900 focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="pg">PG (Paying Guest)</option>
                    <option value="flat">Student Flat / Apartment</option>
                    <option value="hostel">Hostel</option>
                    <option value="room">Private Studio Room</option>
                  </select>
                </div>

                <div>
                  <label className="block uppercase tracking-wider mb-1 text-[11px] text-slate-600">Gender Suitability *</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as any)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-900 focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="co-ed">Co-ed / Unisex</option>
                    <option value="boys">Boys Only</option>
                    <option value="girls">Girls Only</option>
                  </select>
                </div>

                <div>
                  <CitySearchBox
                    label="City"
                    required
                    selectedCity={city}
                    onSelectCity={(newCity) => setCity(newCity)}
                    includeAllOption={false}
                    allowCustomCity={true}
                    variant="form"
                    placeholder="Search or enter city (e.g. Pune, Manipal)..."
                    id="modal-city-search"
                  />
                </div>
              </div>

              {/* Area & Address */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block uppercase tracking-wider mb-1 text-[11px] text-slate-600">Neighborhood / Area *</label>
                  <input
                    type="text"
                    required
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="e.g. North Campus / Vijay Nagar"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-normal text-slate-900 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider mb-1 text-[11px] text-slate-600">Exact Street Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="e.g. Plot 45, Lane 3"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-normal text-slate-900 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Nearest College & Distance */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block uppercase tracking-wider mb-1 text-[11px] text-slate-600">Nearest College / University *</label>
                  <input
                    type="text"
                    required
                    value={collegeName}
                    onChange={(e) => setCollegeName(e.target.value)}
                    placeholder="e.g. Delhi University / Christ Univ"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-normal text-slate-900 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider mb-1 text-[11px] text-slate-600">Distance to Campus (km)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={collegeDistance}
                    onChange={(e) => setCollegeDistance(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-normal text-slate-900 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Pricing & Deposit */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block uppercase tracking-wider mb-1 text-[11px] text-slate-600">Monthly Rent (₹) *</label>
                  <input
                    type="number"
                    required
                    value={rent}
                    onChange={(e) => setRent(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-900 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider mb-1 text-[11px] text-slate-600">Security Deposit (₹)</label>
                  <input
                    type="number"
                    value={deposit}
                    onChange={(e) => setDeposit(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-900 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Food & Curfew */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                <div>
                  <label className="block uppercase tracking-wider mb-1 text-[11px] text-slate-600">Food / Mess Provided?</label>
                  <select
                    value={mealIncluded ? 'yes' : 'no'}
                    onChange={(e) => setMealIncluded(e.target.value === 'yes')}
                    className="w-full p-1.5 bg-white border border-slate-200 rounded-md font-medium"
                  >
                    <option value="yes">Yes (Meals Included)</option>
                    <option value="no">No (Self Kitchen)</option>
                  </select>
                </div>
                <div>
                  <label className="block uppercase tracking-wider mb-1 text-[11px] text-slate-600">Food Type</label>
                  <select
                    value={mealType}
                    onChange={(e) => setMealType(e.target.value as any)}
                    className="w-full p-1.5 bg-white border border-slate-200 rounded-md font-medium"
                  >
                    <option value="veg_and_non_veg">Veg & Non-Veg</option>
                    <option value="veg_only">100% Pure Veg</option>
                  </select>
                </div>
                <div>
                  <label className="block uppercase tracking-wider mb-1 text-[11px] text-slate-600">Curfew Time</label>
                  <input
                    type="text"
                    value={curfew}
                    onChange={(e) => setCurfew(e.target.value)}
                    placeholder="e.g. 11:00 PM or No Curfew"
                    className="w-full p-1.5 bg-white border border-slate-200 rounded-md font-medium"
                  />
                </div>
              </div>

              {/* Amenities checkboxes */}
              <div>
                <label className="block uppercase tracking-wider mb-1.5 text-[11px] text-slate-600">Select Included Amenities</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {AMENITIES_LIST.slice(0, 9).map((amenity) => {
                    const isChecked = selectedAmenities.includes(amenity.id);
                    return (
                      <button
                        type="button"
                        key={amenity.id}
                        onClick={() => handleAmenityToggle(amenity.id)}
                        className={`p-2 rounded-lg text-left border transition-all cursor-pointer flex items-center gap-1.5 ${
                          isChecked
                            ? 'bg-blue-50 border-blue-600 text-blue-900 font-bold'
                            : 'bg-white border-slate-200 text-slate-600'
                        }`}
                      >
                        <span className={`w-3.5 h-3.5 rounded flex items-center justify-center text-[10px] ${
                          isChecked ? 'bg-blue-600 text-white' : 'border border-slate-300'
                        }`}>
                          {isChecked && '✓'}
                        </span>
                        <span className="truncate">{amenity.name.split('(')[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Gemini AI Auto-Writer */}
              <div className="p-3.5 rounded-lg bg-blue-50/70 border border-blue-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-blue-900 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    AI Description & Tagline Enhancer
                  </span>
                  <button
                    type="button"
                    disabled={isGeneratingAi}
                    onClick={handleGenerateAiDescription}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                  >
                    {isGeneratingAi ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Writing...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-blue-200" />
                        <span>Auto-Generate with Gemini</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-blue-800 font-normal">
                  Click to let Gemini AI write an attractive student listing description highlighting safety, fast internet, and food menu.
                </p>
              </div>

              {/* Title, Tagline & Description */}
              <div className="space-y-2.5">
                <div>
                  <label className="block uppercase tracking-wider mb-1 text-[11px] text-slate-600">Listing Title *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Cambridge Scholar House PG"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-900 focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block uppercase tracking-wider mb-1 text-[11px] text-slate-600">Catchy Tagline</label>
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder="e.g. Modern tech-enabled PG 5 mins walk from campus"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-normal text-slate-900 focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block uppercase tracking-wider mb-1 text-[11px] text-slate-600">Full Description</label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe rooms, safety, study areas, and dining facilities..."
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-normal text-slate-900 leading-relaxed focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Owner details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block uppercase tracking-wider mb-1 text-[11px] text-slate-600">Your Name *</label>
                  <input
                    type="text"
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="e.g. Ramesh Sharma"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-normal text-slate-900 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider mb-1 text-[11px] text-slate-600">WhatsApp Phone *</label>
                  <input
                    type="tel"
                    required
                    value={ownerPhone}
                    onChange={(e) => setOwnerPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-normal text-slate-900 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider mb-1 text-[11px] text-slate-600">Your Role</label>
                  <select
                    value={ownerRole}
                    onChange={(e) => setOwnerRole(e.target.value as any)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-900 focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Owner">Direct Landlord / Owner</option>
                    <option value="Warden">Campus Warden</option>
                    <option value="Property Manager">Property Manager</option>
                  </select>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-1/3 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-2/3 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Publish Accommodation Listing</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
