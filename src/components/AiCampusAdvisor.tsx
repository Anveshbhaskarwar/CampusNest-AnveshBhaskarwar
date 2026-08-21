import React, { useState } from 'react';
import { Sparkles, Send, Calculator, HelpCircle, ShieldCheck, Compass, DollarSign, Bot, User, ArrowRight, CheckCircle2 } from 'lucide-react';

export const AiCampusAdvisor: React.FC = () => {
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: `👋 **Welcome to CampusNest AI Advisor!**\n\nI am your 24/7 student accommodation & relocation specialist. I can help you with:\n\n* ⚖️ **PG vs Flat vs Hostel comparison** for your budget & privacy needs\n* 💰 **Monthly student living cost estimations** (Rent + Food + Commute + Utilities)\n* 🎓 **Best student neighborhoods & safety tips** near major university campuses\n* 📝 **Lease agreement checklists** (Security deposit refunds, notice periods, hidden charges)\n\nWhat city or university are you moving to?`,
    },
  ]);
  const [inputPrompt, setInputPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Quick budget calculator state
  const [calcRent, setCalcRent] = useState(12000);
  const [calcFood, setCalcFood] = useState(3500);
  const [calcCommute, setCalcCommute] = useState(1200);
  const [calcUtilities, setCalcUtilities] = useState(1000);
  const [calcDeposit, setCalcDeposit] = useState(15000);

  const totalMonthlyExpense = calcRent + calcFood + calcCommute + calcUtilities;
  const initialMoveInCost = totalMonthlyExpense + calcDeposit;

  const handleSendMessage = async (promptToSend?: string) => {
    const query = promptToSend || inputPrompt;
    if (!query.trim() || isLoading) return;

    const newMessages = [...messages, { role: 'user' as const, text: query }];
    setMessages(newMessages);
    setInputPrompt('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/gemini/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: query,
          conversationHistory: newMessages.slice(-6).map((m) => ({
            role: m.role,
            content: m.text,
          })),
        }),
      });

      const data = await res.json();
      if (data.text) {
        setMessages([...newMessages, { role: 'assistant', text: data.text }]);
      } else {
        setMessages([
          ...newMessages,
          { role: 'assistant', text: 'I encountered an issue generating a response. Please try asking again.' },
        ]);
      }
    } catch (error) {
      setMessages([
        ...newMessages,
        { role: 'assistant', text: 'Network error communicating with CampusNest AI. Please check your connection and retry.' },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const samplePrompts = [
    'Compare PG vs Flat for 2 college students with ₹15,000 budget each',
    'What are the best student areas near Delhi University North Campus with no curfew?',
    'What should I inspect during a PG physical room and food mess visit?',
    'Estimate total monthly student living cost in Bengaluru near Christ University',
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header Banner */}
      <div className="bg-slate-900 rounded-xl p-6 sm:p-7 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-slate-800">
        <div className="space-y-1.5 max-w-2xl">
          <span className="bg-blue-500/20 text-blue-300 text-[10px] font-bold px-2.5 py-0.5 rounded uppercase tracking-wider flex items-center gap-1.5 w-fit border border-blue-500/30">
            <Sparkles className="w-3 h-3 text-blue-400" />
            Gemini AI Relocation Assistant
          </span>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            AI Campus Accommodation & Budget Advisor
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
            Get instant expert guidance on relocating to a new city, avoiding landlord pitfalls, choosing between hostels and private flats, and budgeting your student lifestyle.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-300 bg-white/5 border border-white/10 p-3 rounded-lg">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>Real-time student advice & budget calculator</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: Conversational AI Chat */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col h-[620px] overflow-hidden">
          {/* Chat Header */}
          <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-xs">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900">CampusNest Advisor</h3>
                <span className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Online
                </span>
              </div>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 mt-1 shadow-xs">
                    <Sparkles className="w-3.5 h-3.5 text-blue-200" />
                  </div>
                )}
                <div
                  className={`p-3.5 rounded-xl max-w-[85%] text-xs sm:text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-blue-600 text-white rounded-br-none shadow-xs font-medium'
                      : 'bg-slate-50 text-slate-800 border border-slate-200 rounded-bl-none font-medium'
                  }`}
                >
                  <div className="whitespace-pre-line prose-sm">{m.text}</div>
                </div>
                {m.role === 'user' && (
                  <div className="w-7 h-7 rounded-lg bg-slate-800 text-white flex items-center justify-center shrink-0 mt-1">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-3 justify-start">
                <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 animate-pulse">
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-500 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:0.2s]" />
                  <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:0.4s]" />
                  <span>CampusNest AI is thinking...</span>
                </div>
              </div>
            )}
          </div>

          {/* Preset Prompts Row */}
          <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 flex gap-2 overflow-x-auto">
            {samplePrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(p)}
                className="text-[11px] font-semibold text-blue-700 bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 px-3 py-1 rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer shadow-2xs"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Chat Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3.5 border-t border-slate-200 bg-white flex items-center gap-2"
          >
            <input
              type="text"
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              placeholder="Ask about college areas, budget estimates, PG rules, or lease tips..."
              className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={isLoading || !inputPrompt.trim()}
              className="p-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold transition-all shadow-xs cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Right 1 Column: Interactive Student Budget Calculator */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <Calculator className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900">
                  Student Budget Calculator
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Calculate recurring & move-in costs
                </p>
              </div>
            </div>

            {/* Sliders */}
            <div className="space-y-4 text-xs font-semibold">
              {/* Monthly Rent */}
              <div>
                <div className="flex justify-between text-slate-700 mb-1">
                  <span>Room Rent / PG Fee:</span>
                  <strong className="text-blue-600 font-bold">₹{calcRent.toLocaleString()}</strong>
                </div>
                <input
                  type="range"
                  min={5000}
                  max={35000}
                  step={500}
                  value={calcRent}
                  onChange={(e) => setCalcRent(Number(e.target.value))}
                  className="w-full accent-blue-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                />
              </div>

              {/* Food & Mess */}
              <div>
                <div className="flex justify-between text-slate-700 mb-1">
                  <span>Food / Mess / Tiffin:</span>
                  <strong className="text-slate-900 font-bold">₹{calcFood.toLocaleString()}</strong>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10000}
                  step={500}
                  value={calcFood}
                  onChange={(e) => setCalcFood(Number(e.target.value))}
                  className="w-full accent-blue-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                />
                <span className="text-[10px] text-slate-400 font-normal">Set to ₹0 if PG includes 3-time meals</span>
              </div>

              {/* Transit & Commute */}
              <div>
                <div className="flex justify-between text-slate-700 mb-1">
                  <span>Metro / Bus / Auto Pass:</span>
                  <strong className="text-slate-900 font-bold">₹{calcCommute.toLocaleString()}</strong>
                </div>
                <input
                  type="range"
                  min={0}
                  max={5000}
                  step={200}
                  value={calcCommute}
                  onChange={(e) => setCalcCommute(Number(e.target.value))}
                  className="w-full accent-blue-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                />
              </div>

              {/* Utilities */}
              <div>
                <div className="flex justify-between text-slate-700 mb-1">
                  <span>Electricity, Laundry & WiFi:</span>
                  <strong className="text-slate-900 font-bold">₹{calcUtilities.toLocaleString()}</strong>
                </div>
                <input
                  type="range"
                  min={0}
                  max={4000}
                  step={200}
                  value={calcUtilities}
                  onChange={(e) => setCalcUtilities(Number(e.target.value))}
                  className="w-full accent-blue-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                />
              </div>

              {/* Security Deposit (One-time) */}
              <div>
                <div className="flex justify-between text-slate-700 mb-1">
                  <span>Security Deposit (Refundable 1-time):</span>
                  <strong className="text-slate-900 font-bold">₹{calcDeposit.toLocaleString()}</strong>
                </div>
                <input
                  type="range"
                  min={5000}
                  max={40000}
                  step={1000}
                  value={calcDeposit}
                  onChange={(e) => setCalcDeposit(Number(e.target.value))}
                  className="w-full accent-blue-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Budget Result Box */}
          <div className="bg-slate-900 text-white rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="text-xs text-slate-300 font-medium">Estimated Monthly Cost:</span>
              <span className="text-lg font-bold text-emerald-400">
                ₹{totalMonthlyExpense.toLocaleString()} <span className="text-xs text-slate-400 font-normal">/mo</span>
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">1st Month Move-in (Rent + Deposit):</span>
              <strong className="text-white font-bold">₹{initialMoveInCost.toLocaleString()}</strong>
            </div>

            <button
              onClick={() => handleSendMessage(`Can you review my student budget of ₹${totalMonthlyExpense}/month (Rent ₹${calcRent}, Food ₹${calcFood}, Commute ₹${calcCommute}, Bills ₹${calcUtilities}) and tell me how I can optimize it?`)}
              className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-200" />
              <span>Ask AI to Optimize Budget</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

