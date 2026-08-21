import React, { useState } from 'react';
import { X, CheckCircle2, Shield, Calendar, User, Phone, Mail, GraduationCap, ArrowRight, Sparkles, Building, Download, MessageSquare } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Property, BookingRequest, RoomSharing } from '../types';

interface BookingModalProps {
  property: Property | null;
  onClose: () => void;
  onConfirmBooking: (booking: BookingRequest) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  property,
  onClose,
  onConfirmBooking,
}) => {
  if (!property) return null;

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedSharing, setSelectedSharing] = useState<RoomSharing>(property.sharingOptions[0] || 'single');
  const [moveInDate, setMoveInDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split('T')[0];
  });
  const [durationMonths, setDurationMonths] = useState(6);
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [studentCollege, setStudentCollege] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [confirmedBookingId, setConfirmedBookingId] = useState<string | null>(null);

  const tokenAmount = 1000; // Rs. 1000 token advance to lock bed

  const handleCompleteBooking = (e: React.FormEvent) => {
    e.preventDefault();

    const bookingId = `CN-${Math.floor(100000 + Math.random() * 900000)}`;
    const newBooking: BookingRequest = {
      id: bookingId,
      propertyId: property.id,
      propertyTitle: property.title,
      studentName: studentName || 'Student',
      studentEmail: studentEmail || 'student@campus.edu',
      studentPhone: studentPhone || '+91 98000 00000',
      studentCollege: studentCollege || 'University Student',
      roomSharing: selectedSharing,
      moveInDate,
      durationMonths,
      specialRequests,
      tokenAmountPaid: tokenAmount,
      monthlyRent: property.rentPerMonth,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };

    setConfirmedBookingId(bookingId);
    onConfirmBooking(newBooking);
    setStep(3);

    // Fire celebration confetti
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch (err) {
      // safe fallback
    }
  };

  const getSharingLabel = (s: RoomSharing) => {
    switch (s) {
      case 'single': return 'Single Private Room';
      case 'double': return 'Double Sharing (2 Beds)';
      case 'triple': return 'Triple Sharing (3 Beds)';
      case 'entire_flat': return 'Full Flat';
      default: return s;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div
        className="bg-white w-full max-w-lg rounded-xl shadow-xl overflow-hidden border border-slate-200 flex flex-col my-auto relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
              Instant Student Reservation
            </span>
            <h3 className="font-bold text-base text-slate-900 mt-1">
              {step === 3 ? 'Reservation Confirmed!' : `Book Bed at ${property.title}`}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Indicator */}
        {step !== 3 && (
          <div className="px-5 pt-3 flex items-center gap-2">
            <div className={`flex-1 h-1 rounded-full ${step >= 1 ? 'bg-blue-600' : 'bg-slate-200'}`} />
            <div className={`flex-1 h-1 rounded-full ${step >= 2 ? 'bg-blue-600' : 'bg-slate-200'}`} />
          </div>
        )}

        {/* Body */}
        <div className="p-5">
          {/* Step 1: Room & Dates selection */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Select Room Occupancy
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {property.sharingOptions.map((sh) => (
                    <button
                      key={sh}
                      type="button"
                      onClick={() => setSelectedSharing(sh)}
                      className={`p-3 rounded-lg text-left border transition-all cursor-pointer ${
                        selectedSharing === sh
                          ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-600/20'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <span className="text-xs font-bold text-slate-900 block">{getSharingLabel(sh)}</span>
                      <span className="text-xs font-bold text-blue-600 block mt-0.5">
                        ₹{property.rentPerMonth.toLocaleString()} / mo
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Move In Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Target Move-In Date
                  </label>
                  <input
                    type="date"
                    value={moveInDate}
                    onChange={(e) => setMoveInDate(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Lease Term
                  </label>
                  <select
                    value={durationMonths}
                    onChange={(e) => setDurationMonths(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={3}>3 Months (Short Term)</option>
                    <option value={6}>6 Months (1 Semester)</option>
                    <option value={11}>11 Months (Full Academic Year)</option>
                  </select>
                </div>
              </div>

              {/* Price Calculation Summary */}
              <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600 font-medium">
                  <span>Monthly Rent:</span>
                  <span className="font-bold text-slate-900">₹{property.rentPerMonth.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-600 font-medium">
                  <span>Refundable Security Deposit:</span>
                  <span className="font-bold text-slate-900">₹{property.securityDeposit.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-600 font-medium">
                  <span>Platform & Verification Fee:</span>
                  <span className="font-bold text-emerald-600">FREE (0 Brokerage)</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-slate-900">
                  <span>Token Advance to Lock Bed:</span>
                  <span className="text-sm font-bold text-blue-600">₹{tokenAmount}</span>
                </div>
                <p className="text-[10px] text-slate-500 italic mt-0.5">
                  * Token is 100% deducted from your 1st month rent upon move-in.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <span>Continue to Student Info</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Step 2: Student Details */}
          {step === 2 && (
            <form onSubmit={handleCompleteBooking} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Student Full Name *
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Phone Number (WhatsApp) *
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={studentPhone}
                      onChange={(e) => setStudentPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Student Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={studentEmail}
                      onChange={(e) => setStudentEmail(e.target.value)}
                      placeholder="rahul@college.edu"
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  College / University & Course *
                </label>
                <div className="relative">
                  <GraduationCap className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={studentCollege}
                    onChange={(e) => setStudentCollege(e.target.value)}
                    placeholder="e.g. Delhi University (Hansraj) - B.Com 1st Year"
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Special Notes / Roommate Preferences (Optional)
                </label>
                <textarea
                  rows={2}
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="e.g. Prefer quiet corner room, pure veg food menu, non-smoker roommate..."
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-normal text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-1/3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="w-2/3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Confirm & Lock Bed (₹{tokenAmount})</span>
                </button>
              </div>
            </form>
          )}

          {/* Step 3: Success Confirmation */}
          {step === 3 && (
            <div className="text-center space-y-4 py-2">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
                <CheckCircle2 className="w-7 h-7" />
              </div>

              <div>
                <h4 className="text-lg font-bold text-slate-900">
                  Bed Successfully Reserved!
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Booking Reference: <strong className="text-blue-600 font-bold">{confirmedBookingId}</strong>
                </p>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 text-left space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Property:</span>
                  <strong className="text-slate-900">{property.title}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Occupancy:</span>
                  <strong className="text-slate-900 capitalize">{selectedSharing} Room</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Move-In Date:</span>
                  <strong className="text-slate-900">{moveInDate}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Owner / Warden:</span>
                  <strong className="text-slate-900">{property.owner.name} ({property.owner.phone})</strong>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-emerald-700">
                  <span>Token Received:</span>
                  <span>₹{tokenAmount} (Confirmed)</span>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <a
                  href={`https://wa.me/${property.owner.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                    `Hi ${property.owner.name}, I have reserved a bed at ${property.title} (Booking ID: ${confirmedBookingId}) starting from ${moveInDate}. My name is ${studentName || 'Student'} from ${studentCollege || 'University'}. Looking forward to connecting!`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Send Confirmation to Warden on WhatsApp</span>
                </a>

                <button
                  onClick={onClose}
                  className="w-full py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Done & View in My Stays
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

