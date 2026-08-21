import React, { useState } from 'react';
import { Users, Search, PlusCircle, MessageSquare, GraduationCap, MapPin, Sparkles, Filter, Check, Heart, Shield, Moon, Sun, Utensils } from 'lucide-react';
import { RoommateProfile } from '../types';
import { INITIAL_ROOMMATE_PROFILES, CITIES_LIST } from '../data/mockData';
import { CitySearchBox } from './CitySearchBox';

interface RoommateFinderProps {
  city: string;
}

export const RoommateFinder: React.FC<RoommateFinderProps> = ({ city }) => {
  const [profiles, setProfiles] = useState<RoommateProfile[]>(INITIAL_ROOMMATE_PROFILES);
  const [searchQuery, setSearchQuery] = useState('');
  const [genderFilter, setGenderFilter] = useState<'all' | 'male' | 'female'>('all');
  const [dietFilter, setDietFilter] = useState<'all' | 'veg' | 'non_veg'>('all');
  const [scheduleFilter, setScheduleFilter] = useState<'all' | 'early_bird' | 'night_owl'>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // New Profile Form State
  const [newName, setNewName] = useState('');
  const [newCollege, setNewCollege] = useState('');
  const [newCourse, setNewCourse] = useState('');
  const [newCity, setNewCity] = useState(city === 'all' ? 'Delhi' : city);
  const [newArea, setNewArea] = useState('');
  const [newBudgetMax, setNewBudgetMax] = useState(12000);
  const [newGender, setNewGender] = useState<'male' | 'female' | 'other'>('male');
  const [newDiet, setNewDiet] = useState<'veg' | 'non_veg' | 'eggetarian'>('veg');
  const [newSchedule, setNewSchedule] = useState<'early_bird' | 'night_owl' | 'flexible'>('night_owl');
  const [newBio, setNewBio] = useState('');
  const [newWhatsapp, setNewWhatsapp] = useState('');

  const filteredProfiles = profiles.filter((p) => {
    if (city !== 'all' && p.preferredCity !== city) return false;
    if (genderFilter !== 'all' && p.gender !== genderFilter) return false;
    if (dietFilter !== 'all' && p.lifestyle.diet !== dietFilter) return false;
    if (scheduleFilter !== 'all' && p.lifestyle.sleepSchedule !== scheduleFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.college.toLowerCase().includes(q) ||
        p.course.toLowerCase().includes(q) ||
        p.preferredAreas.some((a) => a.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const newProfile: RoommateProfile = {
      id: `roommate-${Date.now()}`,
      name: newName || 'Student',
      age: 20,
      gender: newGender,
      college: newCollege || 'University Student',
      course: newCourse || 'Degree Program',
      year: '1st Year',
      budgetMin: 8000,
      budgetMax: newBudgetMax,
      preferredCity: newCity,
      preferredAreas: newArea ? [newArea] : ['Campus Zone'],
      lifestyle: {
        sleepSchedule: newSchedule,
        diet: newDiet,
        cleanliness: 'clean_freak',
        studyHabits: 'silent_library',
        smoking: false,
        drinking: false,
      },
      bio: newBio || 'Looking for friendly, focused roommates to share accommodation near campus.',
      avatar: newGender === 'female' 
        ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
        : 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80',
      contactWhatsapp: newWhatsapp || '+919876543210',
      lookingFor: '1 Roommate',
    };

    setProfiles([newProfile, ...profiles]);
    setShowCreateModal(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header Banner */}
      <div className="bg-slate-900 rounded-xl p-6 sm:p-7 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-slate-800 relative overflow-hidden">
        <div className="space-y-1.5 z-10 max-w-2xl">
          <span className="bg-blue-500/20 text-blue-300 text-[10px] font-bold px-2.5 py-0.5 rounded uppercase tracking-wider border border-blue-500/30">
            Student Community
          </span>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            Find Your Ideal Campus Roommate & Flatmate
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
            Moving to a new city alone? Match with fellow students from your university based on budget, study schedule, cleanliness, and diet.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="z-10 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm flex items-center gap-2 cursor-pointer transition-colors shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Post Your Roommate Profile</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-xl p-3 sm:p-4 border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by student college, course (B.Tech, BBA), or area..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap text-xs font-semibold">
          {/* Gender Filter */}
          <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            {(['all', 'male', 'female'] as const).map((g) => (
              <button
                key={g}
                onClick={() => setGenderFilter(g)}
                className={`px-3 py-1 rounded-md capitalize transition-colors cursor-pointer text-xs ${
                  genderFilter === g ? 'bg-white text-blue-600 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900 font-medium'
                }`}
              >
                {g === 'all' ? 'All' : g === 'male' ? 'Boys' : 'Girls'}
              </button>
            ))}
          </div>

          {/* Diet Filter */}
          <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            {(['all', 'veg', 'non_veg'] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDietFilter(d)}
                className={`px-3 py-1 rounded-md transition-colors cursor-pointer text-xs ${
                  dietFilter === d ? 'bg-white text-blue-600 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900 font-medium'
                }`}
              >
                {d === 'all' ? 'Any Diet' : d === 'veg' ? 'Pure Veg' : 'Non-Veg'}
              </button>
            ))}
          </div>

          {/* Schedule Filter */}
          <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            {(['all', 'early_bird', 'night_owl'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setScheduleFilter(s)}
                className={`px-3 py-1 rounded-md transition-colors cursor-pointer text-xs ${
                  scheduleFilter === s ? 'bg-white text-blue-600 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900 font-medium'
                }`}
              >
                {s === 'all' ? 'All Hours' : s === 'early_bird' ? '🌅 Early Bird' : '🌙 Night Owl'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Roommate Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredProfiles.map((p) => {
          const cleanPhone = p.contactWhatsapp.replace(/\D/g, '');
          const waMessage = `Hi ${p.name}! I saw your roommate profile on CampusNest. I am also looking for flatmates near ${p.college}. Are you still looking?`;
          const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(waMessage)}`;

          return (
            <div
              key={p.id}
              className="bg-white rounded-xl border border-slate-200 shadow-sm hover:border-blue-500 hover:shadow-md transition-all p-4 sm:p-5 flex flex-col justify-between"
            >
              <div>
                {/* Profile Top header */}
                <div className="flex items-start gap-3">
                  <img
                    src={p.avatar}
                    alt={p.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-lg object-cover border border-slate-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-sm text-slate-900 truncate">{p.name}</h3>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100">
                        {p.lookingFor}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 font-medium flex items-center gap-1 mt-0.5 truncate">
                      <GraduationCap className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span className="truncate">{p.college}</span>
                    </p>
                    <span className="text-[11px] text-slate-500 font-normal block">
                      {p.course} • {p.year}
                    </span>
                  </div>
                </div>

                {/* Target Areas & Budget */}
                <div className="mt-3.5 p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">Budget:</span>
                    <strong className="text-slate-900 font-bold">
                      ₹{p.budgetMin.toLocaleString()} - ₹{p.budgetMax.toLocaleString()} / mo
                    </strong>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-600 truncate text-[11px]">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate font-medium">{p.preferredAreas.join(', ')} ({p.preferredCity})</span>
                  </div>
                </div>

                {/* Lifestyle Chips */}
                <div className="mt-3 flex items-center gap-1.5 flex-wrap text-[11px] font-medium">
                  <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100">
                    {p.lifestyle.sleepSchedule === 'early_bird' ? '🌅 Early Bird' : p.lifestyle.sleepSchedule === 'night_owl' ? '🌙 Night Owl' : 'Flexible'}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    {p.lifestyle.diet === 'veg' ? '🥗 Pure Veg' : p.lifestyle.diet === 'eggetarian' ? '🥚 Eggetarian' : '🍗 Non-Veg'}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    {p.lifestyle.studyHabits === 'silent_library' ? '📚 Silent Study' : '🎧 Music/Group'}
                  </span>
                </div>

                {/* Bio text */}
                <p className="text-xs text-slate-600 mt-3 line-clamp-3 leading-relaxed font-normal">
                  &ldquo;{p.bio}&rdquo;
                </p>
              </div>

              {/* Action Button */}
              <div className="mt-4 pt-3 border-t border-slate-100">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Post Profile Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-xl shadow-xl p-5 sm:p-6 border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                  Student Roommate Network
                </span>
                <h3 className="font-bold text-base text-slate-900 mt-1">
                  Post Your Flatmate Profile
                </h3>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 text-base cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateProfile} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Your Full Name *</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Ananya Patel"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">College / Institute *</label>
                  <input
                    type="text"
                    required
                    value={newCollege}
                    onChange={(e) => setNewCollege(e.target.value)}
                    placeholder="e.g. Christ University"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Course & Year *</label>
                  <input
                    type="text"
                    required
                    value={newCourse}
                    onChange={(e) => setNewCourse(e.target.value)}
                    placeholder="e.g. BBA 1st Year"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <CitySearchBox
                    label="Target City"
                    required
                    selectedCity={newCity}
                    onSelectCity={(c) => setNewCity(c)}
                    includeAllOption={false}
                    allowCustomCity={true}
                    variant="form"
                    placeholder="Search or enter city..."
                    id="roommate-city-search"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Preferred Area</label>
                  <input
                    type="text"
                    value={newArea}
                    onChange={(e) => setNewArea(e.target.value)}
                    placeholder="e.g. Koramangala"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Max Budget (₹)</label>
                  <input
                    type="number"
                    value={newBudgetMax}
                    onChange={(e) => setNewBudgetMax(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Gender</label>
                  <select
                    value={newGender}
                    onChange={(e) => setNewGender(e.target.value as any)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Diet</label>
                  <select
                    value={newDiet}
                    onChange={(e) => setNewDiet(e.target.value as any)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="veg">Pure Veg</option>
                    <option value="non_veg">Non-Veg</option>
                    <option value="eggetarian">Eggetarian</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Sleep Schedule</label>
                  <select
                    value={newSchedule}
                    onChange={(e) => setNewSchedule(e.target.value as any)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="early_bird">Early Bird</option>
                    <option value="night_owl">Night Owl</option>
                    <option value="flexible">Flexible</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">WhatsApp Number *</label>
                <input
                  type="tel"
                  required
                  value={newWhatsapp}
                  onChange={(e) => setNewWhatsapp(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Short Bio & Habits</label>
                <textarea
                  rows={2}
                  value={newBio}
                  onChange={(e) => setNewBio(e.target.value)}
                  placeholder="Tell potential roommates about your study hours, cleanliness, hobbies..."
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="w-1/3 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold cursor-pointer hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-2/3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs cursor-pointer"
                >
                  Publish Roommate Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

