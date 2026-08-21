export type PropertyType = 'pg' | 'flat' | 'hostel' | 'room';
export type RoomSharing = 'single' | 'double' | 'triple' | 'quad' | 'entire_flat';
export type GenderSuitability = 'boys' | 'girls' | 'co-ed';

export interface UniversityNear {
  name: string;
  distanceKm: number;
  commuteMinutesWalk: number;
  commuteMinutesBus: number;
}

export interface Amenity {
  id: string;
  name: string;
  icon: string;
  category: 'essential' | 'comfort' | 'food' | 'security' | 'study';
}

export interface Review {
  id: string;
  studentName: string;
  studentCollege: string;
  rating: number;
  date: string;
  comment: string;
  stayDuration: string;
  tags: string[];
}

export interface OwnerContact {
  name: string;
  role: 'Owner' | 'Warden' | 'Property Manager' | 'Caregiver';
  phone: string;
  whatsapp: string;
  email: string;
  isVerified: boolean;
  responseTime: string;
  languages: string[];
}

export interface MealPlan {
  included: boolean;
  type?: 'veg_only' | 'veg_and_non_veg';
  mealsProvided?: string[]; // e.g. ["Breakfast", "Lunch", "Dinner", "Evening Tea"]
  menuHighlights?: string;
}

export interface HouseRules {
  curfew: string; // e.g. "10:30 PM", "No Curfew", "11:00 PM"
  guestPolicy: string; // e.g. "Allowed till 8 PM", "Only family", "Anytime"
  noticePeriodDays: number;
  smokingAllowed: boolean;
  drinkingAllowed: boolean;
  petsAllowed: boolean;
}

export interface Property {
  id: string;
  title: string;
  tagline: string;
  type: PropertyType;
  gender: GenderSuitability;
  sharingOptions: RoomSharing[];
  rentPerMonth: number;
  securityDeposit: number;
  maintenanceIncluded: boolean;
  electricityBillExtra: boolean;
  address: string;
  city: string;
  area: string;
  pincode: string;
  lat: number;
  lng: number;
  nearestUniversities: UniversityNear[];
  nearestTransit: string; // e.g. "Metro Station 400m", "Bus Stop 100m"
  safetyRating: number; // out of 5
  rating: number; // out of 5
  totalReviews: number;
  images: string[];
  amenities: string[]; // amenity IDs
  mealPlan: MealPlan;
  houseRules: HouseRules;
  owner: OwnerContact;
  availableBeds: number;
  totalBeds: number;
  availableFrom: string;
  description: string;
  verifiedStudentBadge: boolean;
  floorPlanUrl?: string;
  virtualTourAvailable?: boolean;
}

export interface BookingRequest {
  id: string;
  propertyId: string;
  propertyTitle: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  studentCollege: string;
  roomSharing: RoomSharing;
  moveInDate: string;
  durationMonths: number;
  specialRequests?: string;
  tokenAmountPaid: number;
  monthlyRent: number;
  status: 'confirmed' | 'pending' | 'cancelled';
  createdAt: string;
}

export interface VisitSchedule {
  id: string;
  propertyId: string;
  propertyTitle: string;
  studentName: string;
  studentPhone: string;
  date: string;
  timeSlot: string;
  type: 'in_person' | 'video_call';
  notes?: string;
  createdAt: string;
}

export interface RoommateProfile {
  id: string;
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  college: string;
  course: string;
  year: string;
  budgetMin: number;
  budgetMax: number;
  preferredAreas: string[];
  preferredCity: string;
  lifestyle: {
    sleepSchedule: 'early_bird' | 'night_owl' | 'flexible';
    diet: 'veg' | 'non_veg' | 'eggetarian';
    cleanliness: 'clean_freak' | 'moderate' | 'relaxed';
    studyHabits: 'silent_library' | 'group_study' | 'music_listener';
    smoking: boolean;
    drinking: boolean;
  };
  bio: string;
  avatar: string;
  contactWhatsapp: string;
  lookingFor: '1 Roommate' | '2 Roommates' | 'Flat sharing';
}

export interface FilterOptions {
  city: string;
  searchQuery: string;
  types: PropertyType[];
  genders: GenderSuitability[];
  sharing: RoomSharing[];
  minPrice: number;
  maxPrice: number;
  amenities: string[];
  foodIncludedOnly: boolean;
  noCurfewOnly: boolean;
  verifiedOnly: boolean;
  maxDistanceKm: number;
  sortBy: 'price_asc' | 'price_desc' | 'rating' | 'distance' | 'popularity';
}

export interface FilterState {
  city: string;
  searchQuery: string;
  propertyType: 'all' | PropertyType;
  gender: 'all' | GenderSuitability;
  roomSharing: 'all' | RoomSharing;
  minPrice: number;
  maxPrice: number;
  mealIncluded: 'all' | 'yes' | 'no';
  acRequired: boolean;
  wifiRequired: boolean;
  curfewFlexible: boolean;
  selectedAmenities: string[];
  sortBy: 'recommended' | 'price_asc' | 'price_desc' | 'rating' | 'nearest_college';
}
