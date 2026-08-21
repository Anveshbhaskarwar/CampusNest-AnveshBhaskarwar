import React, { useState } from 'react';
import { X, Calendar, Clock, Video, UserCheck, Phone, CheckCircle2, MessageSquare, MapPin } from 'lucide-react';
import { Property, VisitSchedule } from '../types';

interface ScheduleVisitModalProps {
  property: Property | null;
  onClose: () => void;
  onConfirmSchedule: (visit: VisitSchedule) => void;
}

export const ScheduleVisitModal: React.FC<ScheduleVisitModalProps> = ({
  property,
  onClose,
  onConfirmSchedule,
}) => {
  if (!property) return null;

  const [visitType, setVisitType] = useState<'in_person' | 'video_call'>('in_person');
  const [date, setDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [timeSlot, setTimeSlot] = useState('11:00 AM - 1:00 PM (Morning Slot)');
  const [studentName, setStudentName] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [isScheduled, setIsScheduled] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newVisit: VisitSchedule = {
      id: `VISIT-${Date.now()}`,
      propertyId: property.id,
      propertyTitle: property.title,
      studentName: studentName || 'Student',
      studentPhone: studentPhone || '+91 98000 00000',
      date,
      timeSlot,
      type: visitType,
      notes,
      createdAt: new Date().toISOString(),
    };

    onConfirmSchedule(newVisit);
    setIsScheduled(true);
  };

  const whatsappMessage = `Hi ${property.owner.name}, I would like to schedule a ${
    visitType === 'in_person' ? 'Physical Campus Visit' : 'Live Video Tour'
  } for ${property.title} on ${date} during ${timeSlot}. My name is ${studentName || 'a student'}. Please confirm if this time works for you.`;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div
        className="bg-white w-full max-w-md rounded-xl shadow-xl overflow-hidden border border-slate-200 flex flex-col my-auto relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
              Schedule Property Tour
            </span>
            <h3 className="font-bold text-base text-slate-900 mt-1">
              {property.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5">
          {!isScheduled ? (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Tour Type Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Choose Tour Format
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setVisitType('in_person')}
                    className={`p-3 rounded-lg text-left border transition-all cursor-pointer ${
                      visitType === 'in_person'
                        ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-600/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <UserCheck className="w-4 h-4 text-blue-600 mb-1" />
                    <span className="text-xs font-bold text-slate-900 block">Physical Visit</span>
                    <span className="text-[10px] text-slate-500 font-medium">Visit in person at site</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setVisitType('video_call')}
                    className={`p-3 rounded-lg text-left border transition-all cursor-pointer ${
                      visitType === 'video_call'
                        ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-600/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <Video className="w-4 h-4 text-purple-600 mb-1" />
                    <span className="text-xs font-bold text-slate-900 block">Live Video Tour</span>
                    <span className="text-[10px] text-slate-500 font-medium">WhatsApp / Zoom walk</span>
                  </button>
                </div>
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Time Window
                  </label>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="10:00 AM - 12:00 PM (Morning)">10:00 AM - 12:00 PM</option>
                    <option value="12:00 PM - 3:00 PM (Afternoon)">12:00 PM - 3:00 PM</option>
                    <option value="3:00 PM - 6:00 PM (Evening)">3:00 PM - 6:00 PM</option>
                    <option value="6:00 PM - 8:00 PM (Night)">6:00 PM - 8:00 PM</option>
                  </select>
                </div>
              </div>

              {/* Student info */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Your Full Name
                </label>
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="e.g. Priya Sharma"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  WhatsApp Contact Number
                </label>
                <input
                  type="tel"
                  required
                  value={studentPhone}
                  onChange={(e) => setStudentPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Action */}
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                <span>Confirm Visit Request</span>
              </button>
            </form>
          ) : (
            <div className="text-center space-y-4 py-2">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <h4 className="font-bold text-base text-slate-900">Visit Request Sent!</h4>
                <p className="text-xs text-slate-500 mt-1">
                  The property manager <strong>{property.owner.name}</strong> has received your visit request for{' '}
                  <strong>{date}</strong> ({timeSlot}).
                </p>
              </div>

              <div className="space-y-2 pt-2">
                <a
                  href={`https://wa.me/${property.owner.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                    whatsappMessage
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Notify Warden on WhatsApp</span>
                </a>

                <button
                  onClick={onClose}
                  className="w-full py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

