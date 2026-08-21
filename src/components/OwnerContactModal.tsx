import React, { useState } from 'react';
import { X, Phone, MessageSquare, ShieldCheck, Mail, Clock, Send, Sparkles, Check } from 'lucide-react';
import { Property } from '../types';

interface OwnerContactModalProps {
  property: Property | null;
  onClose: () => void;
}

export const OwnerContactModal: React.FC<OwnerContactModalProps> = ({
  property,
  onClose,
}) => {
  if (!property) return null;

  const [selectedTemplate, setSelectedTemplate] = useState(
    `Hi ${property.owner.name}, I am a student interested in your property "${property.title}" (${property.area}). Is single/double room available for next month?`
  );
  const [customNote, setCustomNote] = useState('');

  const quickTemplates = [
    `Hi ${property.owner.name}, is a room currently available for students at "${property.title}"? What is the monthly rent including food?`,
    `Hello, I would like to visit "${property.title}" tomorrow afternoon to see the rooms and food mess. Are you available?`,
    `Hi, I am moving to study at university nearby. What is the security deposit, curfew timing, and notice period for "${property.title}"?`,
    `Hello, can you send me recent room photos/videos and the weekly mess menu on WhatsApp?`,
  ];

  const fullMessage = customNote ? `${selectedTemplate} Note: ${customNote}` : selectedTemplate;

  const cleanPhone = property.owner.whatsapp.replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(fullMessage)}`;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div
        className="bg-white w-full max-w-lg rounded-xl shadow-xl overflow-hidden border border-slate-200 flex flex-col my-auto relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Direct Landlord / Warden Contact
            </span>
            <h3 className="font-bold text-base text-slate-900 mt-1">
              Connect with {property.owner.name}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Owner Profile Card */}
          <div className="flex items-center gap-3.5 p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="w-11 h-11 rounded-lg bg-blue-600 text-white font-bold text-base flex items-center justify-center shrink-0">
              {property.owner.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <h4 className="text-xs font-bold text-slate-900 truncate">{property.owner.name}</h4>
                {property.owner.isVerified && (
                  <span className="bg-emerald-100 text-emerald-800 text-[10px] font-semibold px-1.5 py-0.2 rounded flex items-center gap-0.5">
                    <ShieldCheck className="w-3 h-3 text-emerald-600" />
                    Verified {property.owner.role}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 font-medium">
                {property.owner.role} • Responds {property.owner.responseTime}
              </p>
              <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-600 font-medium">
                <span>📞 {property.owner.phone}</span>
                <span>💬 {property.owner.languages.join(', ')}</span>
              </div>
            </div>
          </div>

          {/* Quick Inquiry Templates */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Select Pre-filled Student Inquiry
            </label>
            <div className="space-y-1.5">
              {quickTemplates.map((t, idx) => {
                const isSelected = selectedTemplate === t;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedTemplate(t)}
                    className={`w-full text-left p-2.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/70 text-emerald-950 ring-1 ring-emerald-600'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <span className="w-4 h-4 rounded-full border border-current flex items-center justify-center shrink-0 mt-0.5">
                        {isSelected && <Check className="w-2.5 h-2.5" />}
                      </span>
                      <span>{t}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Add-on message */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Add Your College or Specific Question (Optional)
            </label>
            <input
              type="text"
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder="e.g. I am a 1st year B.Tech student joining next Monday"
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-normal text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <a
              href={`tel:${property.owner.phone}`}
              className="py-2.5 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5 text-slate-600" />
              <span>Direct Phone Call</span>
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Open WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

