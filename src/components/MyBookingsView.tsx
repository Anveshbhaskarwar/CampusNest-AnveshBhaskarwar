import React, { useState } from 'react';
import { 
  Calendar, CheckCircle2, Clock, MapPin, Phone, MessageSquare, 
  Trash2, ShieldCheck, ExternalLink, Building, Heart, Video, UserCheck, AlertCircle
} from 'lucide-react';
import { BookingRequest, VisitSchedule, Property } from '../types';

interface MyBookingsViewProps {
  bookings: BookingRequest[];
  visits: VisitSchedule[];
  savedProperties: Property[];
  onSelectProperty: (property: Property) => void;
  onCancelVisit: (visitId: string) => void;
  onBookSaved: (property: Property) => void;
}

export const MyBookingsView: React.FC<MyBookingsViewProps> = ({
  bookings,
  visits,
  savedProperties,
  onSelectProperty,
  onCancelVisit,
  onBookSaved,
}) => {
  const [activeTab, setActiveTab] = useState<'bookings' | 'visits' | 'saved'>('bookings');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
            Student Dashboard
          </span>
          <h2 className="text-xl font-bold text-slate-900 mt-1">
            My Accommodations & Scheduled Visits
          </h2>
          <p className="text-xs text-slate-500 font-normal">
            Manage your active bookings, confirmed room tours, and shortlisted hostels.
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-slate-100 p-1 rounded-lg text-xs font-medium border border-slate-200">
          <button
            onClick={() => setActiveTab('bookings')}
            className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'bookings'
                ? 'bg-white text-blue-600 font-semibold shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>Booked Stays</span>
            <span className="w-4 h-4 rounded-full bg-blue-50 text-blue-600 text-[10px] flex items-center justify-center font-bold">
              {bookings.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('visits')}
            className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'visits'
                ? 'bg-white text-blue-600 font-semibold shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>Scheduled Tours</span>
            <span className="w-4 h-4 rounded-full bg-slate-200 text-slate-700 text-[10px] flex items-center justify-center font-bold">
              {visits.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('saved')}
            className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'saved'
                ? 'bg-white text-blue-600 font-semibold shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>Saved Stays</span>
            <span className="w-4 h-4 rounded-full bg-slate-200 text-slate-700 text-[10px] flex items-center justify-center font-bold">
              {savedProperties.length}
            </span>
          </button>
        </div>
      </div>

      {/* Tab 1: Confirmed Stays */}
      {activeTab === 'bookings' && (
        <div>
          {bookings.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center border border-slate-200 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                <Building className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-base text-slate-900">No Reserved Stays Yet</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Browse our verified student PGs and flats, and book your bed with an advance token to secure your stay before college begins.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between hover:border-slate-300 transition-colors space-y-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1 w-fit">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Reservation Confirmed
                        </span>
                        <h3 className="font-bold text-base text-slate-900 mt-1">
                          {b.propertyTitle}
                        </h3>
                        <p className="text-xs text-slate-500 font-medium">
                          Booking ID: <strong className="text-blue-600">{b.id}</strong>
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="text-base font-bold text-slate-900">
                          ₹{b.monthlyRent.toLocaleString()}
                        </span>
                        <span className="text-xs text-slate-500">/mo</span>
                      </div>
                    </div>

                    {/* Stay details grid */}
                    <div className="mt-3 p-3 bg-slate-50 rounded-lg border border-slate-100 grid grid-cols-2 gap-2.5 text-xs">
                      <div>
                        <span className="text-slate-500 font-normal block">Room Type</span>
                        <strong className="text-slate-900 font-semibold capitalize">{b.roomSharing} Room</strong>
                      </div>
                      <div>
                        <span className="text-slate-500 font-normal block">Move-in Date</span>
                        <strong className="text-slate-900 font-semibold">{b.moveInDate}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500 font-normal block">Lease Duration</span>
                        <strong className="text-slate-900 font-semibold">{b.durationMonths} Months</strong>
                      </div>
                      <div>
                        <span className="text-slate-500 font-normal block">Token Advance Paid</span>
                        <strong className="text-emerald-700 font-semibold">₹{b.tokenAmountPaid} (Adjustable)</strong>
                      </div>
                    </div>

                    <div className="mt-3 text-xs text-slate-600 font-normal flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                      <span>Student: {b.studentName} ({b.studentCollege})</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <a
                      href={`https://wa.me/919876543210?text=${encodeURIComponent(
                        `Hi Warden, I have confirmed booking ${b.id} for ${b.propertyTitle}. My name is ${b.studentName}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>WhatsApp Property Manager</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Scheduled Visits */}
      {activeTab === 'visits' && (
        <div>
          {visits.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center border border-slate-200 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-base text-slate-900">No Scheduled Tours</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Schedule a free physical campus visit or live WhatsApp video tour before making a decision.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visits.map((v) => (
                <div
                  key={v.id}
                  className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between hover:border-slate-300 transition-colors space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded flex items-center gap-1 w-fit ${
                          v.type === 'in_person'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-purple-50 text-purple-700 border border-purple-200'
                        }`}>
                          {v.type === 'in_person' ? (
                            <>
                              <UserCheck className="w-3 h-3" />
                              Physical Campus Visit
                            </>
                          ) : (
                            <>
                              <Video className="w-3 h-3" />
                              Live Video Tour
                            </>
                          )}
                        </span>
                        <h3 className="font-bold text-base text-slate-900 mt-1">
                          {v.propertyTitle}
                        </h3>
                      </div>

                      <button
                        onClick={() => onCancelVisit(v.id)}
                        className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                        title="Cancel visit"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 space-y-1 text-xs">
                      <div className="flex items-center gap-2 text-slate-700">
                        <Calendar className="w-3.5 h-3.5 text-blue-600" />
                        <span>Date: <strong>{v.date}</strong></span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-700">
                        <Clock className="w-3.5 h-3.5 text-blue-600" />
                        <span>Time: <strong>{v.timeSlot}</strong></span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-700">
                        <Phone className="w-3.5 h-3.5 text-blue-600" />
                        <span>Student: {v.studentName} ({v.studentPhone})</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                    <a
                      href={`https://wa.me/919876543210?text=${encodeURIComponent(
                        `Hi Warden, I have scheduled a ${v.type} tour for ${v.propertyTitle} on ${v.date} (${v.timeSlot}). My name is ${v.studentName}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Coordinate with Warden on WhatsApp</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Saved Stays */}
      {activeTab === 'saved' && (
        <div>
          {savedProperties.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center border border-slate-200 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-base text-slate-900">No Saved Stays</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Tap the heart icon on any accommodation card to shortlist it and compare later.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {savedProperties.map((p) => (
                <div
                  key={p.id}
                  className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden hover:border-slate-300 transition-colors flex flex-col justify-between"
                >
                  <div className="relative aspect-16/10">
                    <img src={p.images[0]} alt={p.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    <div className="absolute top-3 left-3 bg-slate-900/80 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                      {p.type} • {p.gender}
                    </div>
                  </div>

                  <div className="p-4 space-y-1.5 flex-1">
                    <h4 className="font-bold text-sm text-slate-900 line-clamp-1">{p.title}</h4>
                    <p className="text-xs text-slate-500 flex items-center gap-1 font-normal">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      <span>{p.area}, {p.city}</span>
                    </p>
                    <div className="flex items-baseline gap-1 pt-1">
                      <span className="text-base font-bold text-slate-900">₹{p.rentPerMonth.toLocaleString()}</span>
                      <span className="text-xs text-slate-500">/mo</span>
                    </div>
                  </div>

                  <div className="p-4 pt-0 flex gap-2">
                    <button
                      onClick={() => onSelectProperty(p)}
                      className="flex-1 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      View Details
                    </button>
                    <button
                      onClick={() => onBookSaved(p)}
                      className="flex-1 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer shadow-xs"
                    >
                      Book Bed
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
