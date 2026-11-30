import React, { memo, useState, useEffect, useRef } from 'react';

// ==========================================
// 1. APPOINTMENTS MODAL
// ==========================================
interface AppointmentItem {
  id: string;
  title: string;
  provider: string;
  date: string;
  time: string;
  type: string;
  status: 'Confirmed' | 'Pending';
}

interface AppointmentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAskLumi: (text: string) => void;
}

export const AppointmentsModal: React.FC<AppointmentsModalProps> = memo(
  function AppointmentsModal({ isOpen, onClose, onAskLumi }) {
    const [appointments, setAppointments] = useState<AppointmentItem[]>([
      {
        id: '1',
        title: 'General Health & Vitals Check',
        provider: 'Dr. Ananya Roy (Cardiologist)',
        date: 'Tomorrow, Dec 2',
        time: '10:30 AM',
        type: 'In-Clinic',
        status: 'Confirmed',
      },
      {
        id: '2',
        title: 'Voice Therapy & Focus Review',
        provider: 'Lumi AI Companion Session',
        date: 'Thursday, Dec 4',
        time: '04:00 PM',
        type: 'Virtual Audio',
        status: 'Confirmed',
      },
    ]);

    const [isBooking, setIsBooking] = useState(false);
    const [newTitle, setNewTitle] = useState('');
    const [newProvider, setNewProvider] = useState('Dr. Priya Sharma (Neurologist)');
    const [newDate, setNewDate] = useState('Friday, Dec 5');
    const [newTime, setNewTime] = useState('11:00 AM');

    if (!isOpen) return null;

    const handleCreateAppointment = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newTitle.trim()) return;

      const created: AppointmentItem = {
        id: Date.now().toString(),
        title: newTitle.trim(),
        provider: newProvider,
        date: newDate,
        time: newTime,
        type: 'Appointment',
        status: 'Confirmed',
      };

      setAppointments((prev) => [created, ...prev]);
      setIsBooking(false);
      setNewTitle('');
      onAskLumi(`I have scheduled an appointment: "${created.title}" with ${created.provider} on ${created.date} at ${created.time}. Can you remind me?`);
    };

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
        <div className="bg-surface-container-lowest border border-primary/15 rounded-3xl p-6 w-full max-w-lg shadow-2xl flex flex-col gap-5 max-h-[85vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-outline-variant/30">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl">calendar_month</span>
              </div>
              <div>
                <h3 className="font-headline font-bold text-lg text-on-surface">Appointments</h3>
                <p className="text-xs text-on-surface-variant">View and manage your health consultations</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
          </div>

          {/* List or Form */}
          {!isBooking ? (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                  Upcoming ({appointments.length})
                </span>
                <button
                  onClick={() => setIsBooking(true)}
                  className="px-3 py-1.5 rounded-xl bg-primary text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-primary/90 transition-all shadow-sm shadow-primary/20"
                >
                  <span className="material-symbols-outlined text-sm">add</span>
                  Book New
                </button>
              </div>

              {appointments.map((apt) => (
                <div
                  key={apt.id}
                  className="p-4 rounded-2xl bg-surface-container-low/70 border border-outline-variant/30 flex items-center justify-between hover:border-primary/30 transition-all"
                >
                  <div className="flex flex-col gap-1">
                    <span className="font-semibold text-sm text-on-surface">{apt.title}</span>
                    <span className="text-xs text-on-surface-variant flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-xs text-primary">person</span>
                      {apt.provider}
                    </span>
                    <span className="text-xs text-on-surface-variant flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-xs text-secondary">schedule</span>
                      {apt.date} • {apt.time} ({apt.type})
                    </span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-secondary-container/40 text-secondary border border-secondary/20">
                    {apt.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <form onSubmit={handleCreateAppointment} className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-primary uppercase tracking-wider">Book New Consultation</span>
                <button
                  type="button"
                  onClick={() => setIsBooking(false)}
                  className="text-xs text-on-surface-variant hover:underline"
                >
                  Cancel
                </button>
              </div>

              <div>
                <label className="text-xs font-semibold text-on-surface-variant block mb-1">Reason / Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Heart checkup or Follow-up consultation"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant/40 bg-surface-container-low text-on-surface text-sm focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-on-surface-variant block mb-1">Doctor / Specialist</label>
                  <select
                    value={newProvider}
                    onChange={(e) => setNewProvider(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-outline-variant/40 bg-surface-container-low text-on-surface text-xs focus:outline-none focus:border-primary"
                  >
                    <option value="Dr. Priya Sharma (Neurologist)">Dr. Priya Sharma (Neurology)</option>
                    <option value="Dr. Ananya Roy (Cardiologist)">Dr. Ananya Roy (Cardiology)</option>
                    <option value="Dr. Vikram Sen (General Medicine)">Dr. Vikram Sen (Medicine)</option>
                    <option value="Lumi AI Wellness Checkup">Lumi AI Wellness Check</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-on-surface-variant block mb-1">Date</label>
                  <input
                    type="text"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-outline-variant/40 bg-surface-container-low text-on-surface text-xs focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-on-surface-variant block mb-1">Time Slot</label>
                <select
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-outline-variant/40 bg-surface-container-low text-on-surface text-xs focus:outline-none focus:border-primary"
                >
                  <option value="10:00 AM">10:00 AM</option>
                  <option value="11:30 AM">11:30 AM</option>
                  <option value="02:00 PM">02:00 PM</option>
                  <option value="04:30 PM">04:30 PM</option>
                </select>
              </div>

              <button
                type="submit"
                className="mt-2 py-3 px-4 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary/95 transition-all shadow-md shadow-primary/25 cursor-pointer"
              >
                Confirm Appointment
              </button>
            </form>
          )}

          {/* Quick AI Action */}
          <div className="pt-2 border-t border-outline-variant/20 flex items-center justify-between">
            <span className="text-xs text-on-surface-variant">Need Lumi to arrange this for you?</span>
            <button
              onClick={() => {
                onClose();
                onAskLumi("Can you help me check my appointment schedule and book a follow-up?");
              }}
              className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-sm">smart_toy</span>
              Ask Lumi
            </button>
          </div>
        </div>
      </div>
    );
  }
);

// ==========================================
// 2. SERVICES MODAL
// ==========================================
interface ServicesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAskLumi: (text: string) => void;
}

export const ServicesModal: React.FC<ServicesModalProps> = memo(
  function ServicesModal({ isOpen, onClose, onAskLumi }) {
    if (!isOpen) return null;

    const services = [
      {
        id: 'health',
        name: 'AI Health Assessment',
        desc: 'Real-time conversational vitals & symptom screening with Lumi AI.',
        icon: 'health_and_safety',
        badge: 'Popular',
        prompt: 'Can you give me a quick health and wellness assessment?',
      },
      {
        id: 'voice',
        name: 'Voice Calm & Guided Therapy',
        desc: 'Interactive guided breathwork, stress reduction, and mindful conversation.',
        icon: 'record_voice_over',
        badge: 'Voice Active',
        prompt: 'Guide me through a relaxing 2-minute breathing and mindfulness exercise in Hindi or English.',
      },
      {
        id: 'telehealth',
        name: 'Specialist Tele-Consultation',
        desc: 'Connect directly with certified practitioners & emergency clinicians.',
        icon: 'video_chat',
        badge: '24/7 On-Call',
        prompt: 'How can I connect with a certified medical doctor through telehealth?',
      },
      {
        id: 'records',
        name: 'Health Records & Medication Vault',
        desc: 'Encrypted storage for prescriptions, lab results, and dosage reminders.',
        icon: 'folder_managed',
        badge: 'Private',
        prompt: 'Show me my medication schedule and health record details.',
      },
    ];

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
        <div className="bg-surface-container-lowest border border-primary/15 rounded-3xl p-6 w-full max-w-lg shadow-2xl flex flex-col gap-5 max-h-[85vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-outline-variant/30">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl">grid_view</span>
              </div>
              <div>
                <h3 className="font-headline font-bold text-lg text-on-surface">Available Services</h3>
                <p className="text-xs text-on-surface-variant">Explore care, companion therapy & consultations</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
          </div>

          {/* Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {services.map((srv) => (
              <div
                key={srv.id}
                className="p-4 rounded-2xl bg-surface-container-low/70 border border-outline-variant/30 flex flex-col justify-between hover:border-primary/40 hover:shadow-md transition-all group"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                      <span className="material-symbols-outlined text-lg">{srv.icon}</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-secondary-container/40 text-secondary border border-secondary/20">
                      {srv.badge}
                    </span>
                  </div>
                  <h4 className="font-bold text-xs text-on-surface mb-1">{srv.name}</h4>
                  <p className="text-[11px] text-on-surface-variant line-clamp-2 leading-relaxed">{srv.desc}</p>
                </div>

                <button
                  onClick={() => {
                    onClose();
                    onAskLumi(srv.prompt);
                  }}
                  className="mt-3 w-full py-1.5 rounded-xl bg-surface-container hover:bg-primary hover:text-white text-primary text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                >
                  <span>Launch Service</span>
                  <span className="material-symbols-outlined text-xs">arrow_forward</span>
                </button>
              </div>
            ))}
          </div>

          {/* Footer Note */}
          <p className="text-[11px] text-center text-on-surface-variant">
            All services are synchronized with your personal Lumi care profile.
          </p>
        </div>
      </div>
    );
  }
);

// ==========================================
// 3. NOTICES MODAL
// ==========================================
interface NoticeItem {
  id: string;
  title: string;
  date: string;
  category: string;
  summary: string;
  read: boolean;
}

interface NoticesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReadAloud: (text: string) => void;
}

export const NoticesModal: React.FC<NoticesModalProps> = memo(
  function NoticesModal({ isOpen, onClose, onReadAloud }) {
    const [notices, setNotices] = useState<NoticeItem[]>([
      {
        id: '1',
        title: 'Flu Vaccination & Health Drive',
        date: 'Today, 09:00 AM',
        category: 'Health Update',
        summary: 'Annual seasonal flu vaccination slots are open this week. Schedule a quick 10-minute checkup with our primary nurse.',
        read: false,
      },
      {
        id: '2',
        title: 'New Indian Accent & Hindi Voice Live',
        date: 'Yesterday',
        category: 'System Update',
        summary: 'Lumi now natively speaks with a warm Indian accent and understands Hindi seamlessly. Try speaking in Hindi anytime!',
        read: false,
      },
      {
        id: '3',
        title: 'Clinic Holiday Schedule for Next Week',
        date: 'Nov 28',
        category: 'Announcement',
        summary: 'Outpatient consultations will operate 9 AM - 2 PM next Tuesday. Emergency reception lines remain open 24/7.',
        read: true,
      },
    ]);

    if (!isOpen) return null;

    const toggleRead = (id: string) => {
      setNotices((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
      );
    };

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
        <div className="bg-surface-container-lowest border border-primary/15 rounded-3xl p-6 w-full max-w-lg shadow-2xl flex flex-col gap-4 max-h-[85vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-outline-variant/30">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl">notifications</span>
              </div>
              <div>
                <h3 className="font-headline font-bold text-lg text-on-surface">Notices & Bulletins</h3>
                <p className="text-xs text-on-surface-variant">Official updates and health advisories</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
          </div>

          {/* List */}
          <div className="flex flex-col gap-3">
            {notices.map((n) => (
              <div
                key={n.id}
                className={`p-4 rounded-2xl border transition-all ${
                  n.read
                    ? 'bg-surface-container-low/40 border-outline-variant/20 opacity-80'
                    : 'bg-surface-container-low/80 border-primary/20 shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/15">
                      {n.category}
                    </span>
                    <span className="text-[11px] text-on-surface-variant">{n.date}</span>
                  </div>
                  {!n.read && (
                    <span className="w-2 h-2 rounded-full bg-secondary ring-4 ring-secondary/20"></span>
                  )}
                </div>

                <h4 className="font-bold text-xs text-on-surface mb-1">{n.title}</h4>
                <p className="text-xs text-on-surface-variant leading-relaxed mb-3">{n.summary}</p>

                <div className="flex items-center justify-between pt-2 border-t border-outline-variant/20">
                  <button
                    onClick={() => onReadAloud(`Notice: ${n.title}. ${n.summary}`)}
                    className="text-xs font-semibold text-primary hover:text-primary/80 flex items-center gap-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-sm">volume_up</span>
                    Lumi Read Aloud
                  </button>

                  <button
                    onClick={() => toggleRead(n.id)}
                    className="text-xs text-on-surface-variant hover:underline cursor-pointer"
                  >
                    {n.read ? 'Mark unread' : 'Mark as read'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
);

// ==========================================
// 4. MORE OPTIONS MODAL
// ==========================================
interface MoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectOption: (title: string, prompt: string) => void;
}

export const MoreModal: React.FC<MoreModalProps> = memo(
  function MoreModal({ isOpen, onClose, onSelectOption }) {
    if (!isOpen) return null;

    const options = [
      {
        id: 'emergency',
        title: 'Emergency Contacts',
        desc: 'Direct line to designated family members & SOS response team.',
        icon: 'contact_emergency',
        prompt: 'Show me my registered emergency contacts and SOS phone numbers.',
      },
      {
        id: 'diet',
        title: 'Diet & Nutrition Tracker',
        desc: 'Review meal plans, water intake, and dietary guidance.',
        icon: 'nutrition',
        prompt: 'Give me a healthy nutritional tip and check today\'s hydration goal.',
      },
      {
        id: 'preferences',
        title: 'Voice & Language Settings',
        desc: 'Switch between Indian English, Hindi, and adjust speech pace.',
        icon: 'tune',
        prompt: 'Can you speak in Hindi and tell me how you can assist me today?',
      },
      {
        id: 'privacy',
        title: 'Privacy & Security Vault',
        desc: 'Manage end-to-end encryption keys and AI memory retention.',
        icon: 'security',
        prompt: 'What privacy safeguards and encryption standards are protecting my data?',
      },
    ];

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
        <div className="bg-surface-container-lowest border border-primary/15 rounded-3xl p-6 w-full max-w-md shadow-2xl flex flex-col gap-4">
          <div className="flex items-center justify-between pb-3 border-b border-outline-variant/30">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl">more_horiz</span>
              </div>
              <div>
                <h3 className="font-headline font-bold text-lg text-on-surface">More Options</h3>
                <p className="text-xs text-on-surface-variant">System tools, preferences & emergency aids</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
          </div>

          <div className="flex flex-col gap-2.5">
            {options.map((opt) => (
              <button
                key={opt.id}
                onClick={() => {
                  onClose();
                  onSelectOption(opt.title, opt.prompt);
                }}
                className="w-full text-left p-3.5 rounded-2xl bg-surface-container-low/70 border border-outline-variant/30 hover:border-primary/40 hover:bg-surface-container transition-all flex items-center gap-3 group cursor-pointer"
              >
                <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                  <span className="material-symbols-outlined text-lg">{opt.icon}</span>
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-xs text-on-surface">{opt.title}</h4>
                  <p className="text-[11px] text-on-surface-variant leading-tight">{opt.desc}</p>
                </div>
                <span className="material-symbols-outlined text-sm text-on-surface-variant group-hover:translate-x-0.5 transition-transform">
                  chevron_right
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }
);

// ==========================================
// 5. CALL RECEPTION LIVE MODAL
// ==========================================
interface CallReceptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLumiPrompt?: (text: string) => void;
}

export const CallReceptionModal: React.FC<CallReceptionModalProps> = memo(
  function CallReceptionModal({ isOpen, onClose, onLumiPrompt }) {
    const [seconds, setSeconds] = useState(0);
    const [isMuted, setIsMuted] = useState(false);
    const [isSpeaker, setIsSpeaker] = useState(true);
    const [status, setStatus] = useState<'Connecting...' | 'Connected' | 'On Hold'>('Connecting...');
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
      if (isOpen) {
        setSeconds(0);
        setStatus('Connecting...');
        const connectTimeout = setTimeout(() => {
          setStatus('Connected');
        }, 1800);

        timerRef.current = setInterval(() => {
          setSeconds((s) => s + 1);
        }, 1000);

        return () => {
          clearTimeout(connectTimeout);
          if (timerRef.current) clearInterval(timerRef.current);
        };
      }
    }, [isOpen]);

    if (!isOpen) return null;

    const formatTime = (totalSec: number) => {
      const mins = Math.floor(totalSec / 60);
      const secs = totalSec % 60;
      return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
        <div className="bg-surface-container-lowest border border-primary/20 rounded-[2.5rem] p-7 w-full max-w-sm shadow-2xl flex flex-col items-center text-center gap-5 relative overflow-hidden">
          {/* Subtle Ambient Ring */}
          <div className="absolute -top-16 -left-16 w-44 h-44 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -right-16 w-44 h-44 rounded-full bg-secondary/10 blur-3xl pointer-events-none" />

          {/* Status Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-low border border-outline-variant/40 text-xs font-semibold text-on-surface">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                status === 'Connected' ? 'bg-secondary animate-pulse' : 'bg-primary animate-ping'
              }`}
            />
            <span>{status}</span>
          </div>

          {/* Caller Avatar & Waveform Rings */}
          <div className="relative my-2 flex items-center justify-center">
            <div className="w-24 h-24 rounded-full bg-primary-fixed/40 animate-ping absolute opacity-40 pointer-events-none" />
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-primary-container text-white flex items-center justify-center shadow-xl shadow-primary/30 z-10">
              <span className="material-symbols-outlined text-3xl">local_hospital</span>
            </div>
          </div>

          {/* Caller Details */}
          <div>
            <h3 className="font-headline font-bold text-xl text-on-surface">Central Reception Desk</h3>
            <p className="text-xs text-on-surface-variant mt-0.5">Emergency & Patient Care Liaison</p>
            <p className="font-mono text-primary font-bold text-sm mt-2">{formatTime(seconds)}</p>
          </div>

          {/* Waveform Simulator */}
          <div className="flex items-center justify-center gap-1.5 h-7">
            {[40, 75, 25, 90, 60, 100, 45, 80, 30].map((h, i) => (
              <span
                key={i}
                className="w-1 bg-primary/70 rounded-full transition-all duration-300"
                style={{
                  height: status === 'Connected' ? `${(h * (0.4 + (seconds % 3) * 0.2)).toFixed(0)}%` : '20%',
                }}
              />
            ))}
          </div>

          {/* Controls */}
          <div className="flex items-center gap-4 mt-2">
            {/* Mute */}
            <button
              onClick={() => setIsMuted(!isMuted)}
              title={isMuted ? 'Unmute' : 'Mute'}
              className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all cursor-pointer ${
                isMuted
                  ? 'bg-error/15 text-error border border-error/30'
                  : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
              }`}
            >
              <span className="material-symbols-outlined text-xl">{isMuted ? 'mic_off' : 'mic'}</span>
            </button>

            {/* End Call Button (Big Red) */}
            <button
              onClick={() => {
                onClose();
                if (onLumiPrompt) {
                  onLumiPrompt("Reception call completed. Can you review if any follow-up is needed?");
                }
              }}
              title="End Call"
              className="w-16 h-16 rounded-full bg-error text-white flex items-center justify-center shadow-lg shadow-error/30 hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-2xl rotate-[135deg]">call</span>
            </button>

            {/* Speaker */}
            <button
              onClick={() => setIsSpeaker(!isSpeaker)}
              title={isSpeaker ? 'Speaker On' : 'Speaker Off'}
              className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all cursor-pointer ${
                isSpeaker
                  ? 'bg-primary-fixed/50 text-primary border border-primary/30'
                  : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
              }`}
            >
              <span className="material-symbols-outlined text-xl">{isSpeaker ? 'volume_up' : 'volume_down'}</span>
            </button>
          </div>

          <p className="text-[11px] text-on-surface-variant">
            Emergency dispatcher is listening. Tap End Call when finished.
          </p>
        </div>
      </div>
    );
  }
);
