import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Users,
  MapPin,
  Sparkles,
  CheckCircle2,
  X,
  Star,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { RestaurantInfo, Reservation } from '../types';

interface ReservationModalProps {
  restaurants: RestaurantInfo[];
  selectedRestaurantId?: string;
  onClose: () => void;
  onReservationCreated: (res: Reservation) => void;
}

export const ReservationModal: React.FC<ReservationModalProps> = ({
  restaurants,
  selectedRestaurantId,
  onClose,
  onReservationCreated,
}) => {
  const [activeRestaurant, setActiveRestaurant] = useState<RestaurantInfo>(
    restaurants.find((r) => r.id === selectedRestaurantId) || restaurants[0]
  );

  const [partySize, setPartySize] = useState(2);
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('7:30 PM');
  const [sectionPreference, setSectionPreference] = useState('Romantic Booth');
  const [guestName, setGuestName] = useState('Eleanor Sterling');
  const [guestEmail, setGuestEmail] = useState('eleanor.sterling@example.com');
  const [guestPhone, setGuestPhone] = useState('+1 (555) 389-4421');
  const [specialOccasion, setSpecialOccasion] = useState('Romantic Anniversary');
  const [dietaryRequests, setDietaryRequests] = useState('1 Gluten-Free guest');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedReservation, setConfirmedReservation] = useState<Reservation | null>(null);

  const timeSlots = ['5:00 PM', '5:45 PM', '6:30 PM', '7:15 PM', '8:00 PM', '8:45 PM', '9:30 PM'];
  const sections = ['Romantic Booth', 'Chef Counter', 'Main Dining Room', 'Patio Garden', 'VIP Private Lounge'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const newRes: Reservation = {
      id: `RES-${Math.floor(1000 + Math.random() * 9000)}`,
      restaurantId: activeRestaurant.id,
      restaurantName: activeRestaurant.name,
      guestName,
      guestEmail,
      guestPhone,
      partySize,
      date,
      time,
      sectionPreference,
      specialOccasion,
      dietaryRequests,
      status: 'confirmed',
      confirmationCode: `LUM-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
    };

    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newRes),
      });
      const data = await res.json();
      if (data.success) {
        setConfirmedReservation(data.reservation);
      } else {
        setConfirmedReservation(newRes);
      }
    } catch {
      setConfirmedReservation(newRes);
    } finally {
      setIsSubmitting(false);
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      onReservationCreated(newRes);
    }
  };

  return (
    <div id="reservation-modal" className="fixed inset-0 z-50 bg-[#0A0A0B]/85 backdrop-blur-xl flex items-center justify-center p-4 overflow-y-auto animate-in fade-in">
      <div className="w-full max-w-2xl bg-[#111114] border border-white/10 rounded-2xl shadow-2xl overflow-hidden my-auto">
        
        {/* Header */}
        <div className="p-5 px-6 bg-[#0A0A0B] border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                {confirmedReservation ? 'Reservation Confirmed' : 'Reserve a Table'}
              </h3>
              <p className="text-xs text-zinc-400 font-mono">Instant VIP Table Booking & AR Menu Preview</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#16161A] text-zinc-400 hover:text-white hover:bg-zinc-800 border border-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!confirmedReservation ? (
          <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
            
            {/* Restaurant Selector */}
            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                Select Destination Restaurant
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {restaurants.map((rest) => (
                  <button
                    key={rest.id}
                    type="button"
                    onClick={() => setActiveRestaurant(rest)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      activeRestaurant.id === rest.id
                        ? 'bg-cyan-500/15 border-cyan-500 text-white shadow-md'
                        : 'bg-[#0A0A0B] border-white/10 text-zinc-400 hover:border-cyan-500/30'
                    }`}
                  >
                    <div className="font-bold text-xs text-white line-clamp-1">{rest.name}</div>
                    <div className="text-[10px] text-zinc-500 mt-0.5 font-mono">{rest.cuisine}</div>
                    <div className="flex items-center gap-1 mt-1.5 text-[10px] text-cyan-400 font-semibold font-mono">
                      <Star className="w-3 h-3 fill-cyan-400" />
                      <span>{rest.rating}</span>
                      <span className="text-zinc-500">({rest.reviewCount})</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Date, Time & Party Size */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Party Size */}
              <div className="p-3.5 rounded-xl bg-[#0A0A0B] border border-white/10 space-y-1.5">
                <label className="text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-cyan-400" /> Party Size
                </label>
                <select
                  value={partySize}
                  onChange={(e) => setPartySize(Number(e.target.value))}
                  className="w-full bg-[#16161A] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 10].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Guest' : 'Guests'}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date Picker */}
              <div className="p-3.5 rounded-xl bg-[#0A0A0B] border border-white/10 space-y-1.5">
                <label className="text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-cyan-400" /> Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-[#16161A] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              {/* Time Slot */}
              <div className="p-3.5 rounded-xl bg-[#0A0A0B] border border-white/10 space-y-1.5">
                <label className="text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-cyan-400" /> Time Slot
                </label>
                <select
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full bg-[#16161A] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                >
                  {timeSlots.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Seating Section Preference */}
            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                Atmosphere & Table Section
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {sections.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setSectionPreference(sec)}
                    className={`p-3 rounded-xl text-xs font-medium border transition-all ${
                      sectionPreference === sec
                        ? 'bg-cyan-500/15 border-cyan-500 text-cyan-300 font-semibold'
                        : 'bg-[#0A0A0B] border-white/10 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {sec}
                  </button>
                ))}
              </div>
            </div>

            {/* Guest Details */}
            <div className="space-y-3 p-4 rounded-xl bg-[#0A0A0B] border border-white/10">
              <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-zinc-400">
                Primary Guest Contact & Special Requests
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Full Name"
                  className="px-3 py-2 bg-[#16161A] border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-cyan-500"
                />
                <input
                  type="email"
                  required
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="Email Address"
                  className="px-3 py-2 bg-[#16161A] border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                />
                <input
                  type="tel"
                  required
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="px-3 py-2 bg-[#16161A] border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <input
                  type="text"
                  value={specialOccasion}
                  onChange={(e) => setSpecialOccasion(e.target.value)}
                  placeholder="Occasion (Anniversary, Birthday, Business)"
                  className="px-3 py-2 bg-[#16161A] border border-white/10 rounded-lg text-xs text-zinc-300 focus:outline-none focus:border-cyan-500"
                />
                <input
                  type="text"
                  value={dietaryRequests}
                  onChange={(e) => setDietaryRequests(e.target.value)}
                  placeholder="Dietary requests (Allergens, Vegan, etc.)"
                  className="px-3 py-2 bg-[#16161A] border border-white/10 rounded-lg text-xs text-zinc-300 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* Book Button */}
            <button
              id="confirm-reservation-btn"
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 rounded-xl font-bold text-xs bg-gradient-to-r from-cyan-500 to-teal-400 hover:from-cyan-400 hover:to-teal-300 text-zinc-950 shadow-xl shadow-cyan-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50 font-mono"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
                  <span>SECURING TABLE...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>CONFIRM TABLE BOOKING</span>
                </>
              )}
            </button>
          </form>
        ) : (
          /* Confirmation Pass */
          <div className="p-6 space-y-5 animate-in zoom-in-95 text-center">
            <div className="w-14 h-14 rounded-full bg-cyan-500/10 border border-cyan-400/40 text-cyan-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Table Reserved!</h3>
              <p className="text-xs text-zinc-400 mt-0.5 font-mono">
                Confirmation code: <span className="text-cyan-400 font-bold">{confirmedReservation.confirmationCode}</span>
              </p>
            </div>

            {/* VIP Card */}
            <div className="p-5 rounded-xl bg-[#0A0A0B] border border-cyan-500/40 text-left space-y-3 shadow-2xl">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-[10px] text-cyan-400 font-mono font-bold uppercase tracking-widest">
                    VIP Dining Reservation
                  </div>
                  <h4 className="text-base font-bold text-white">{confirmedReservation.restaurantName}</h4>
                </div>
                <span className="px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-mono font-bold">
                  CONFIRMED
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 text-xs border-t border-white/10">
                <div>
                  <span className="text-zinc-500 text-[10px] uppercase font-mono">Guest</span>
                  <div className="font-semibold text-white">{confirmedReservation.guestName}</div>
                </div>
                <div>
                  <span className="text-zinc-500 text-[10px] uppercase font-mono">Party</span>
                  <div className="font-semibold text-white">{confirmedReservation.partySize} Guests</div>
                </div>
                <div>
                  <span className="text-zinc-500 text-[10px] uppercase font-mono">Date & Time</span>
                  <div className="font-semibold text-cyan-300 font-mono">
                    {confirmedReservation.date} at {confirmedReservation.time}
                  </div>
                </div>
                <div>
                  <span className="text-zinc-500 text-[10px] uppercase font-mono">Section</span>
                  <div className="font-semibold text-white">{confirmedReservation.sectionPreference}</div>
                </div>
              </div>

              {confirmedReservation.specialOccasion && (
                <div className="pt-2 text-xs text-zinc-400 border-t border-white/10">
                  <span className="text-cyan-400 font-mono">Note: </span> {confirmedReservation.specialOccasion}
                </div>
              )}
            </div>

            <button
              onClick={onClose}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 hover:from-cyan-400 hover:to-teal-300 text-zinc-950 font-mono font-bold text-xs transition-colors"
            >
              BROWSE 3D AR MENU
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
