import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Star, DollarSign, MessageSquare, ShieldCheck, Search, Filter, X } from 'lucide-react';
import { db, auth } from '../firebase';
import { collection, query, getDocs, addDoc, where } from 'firebase/firestore';
import { Doctor, Consultation, Assessment } from '../types';
import { cn } from '../lib/utils';
import { loadStripe } from '@stripe/stripe-js';

const stripePromise = loadStripe((import.meta as any).env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_mock');

const MOCK_DOCTORS: Doctor[] = [
  {
    uid: 'doc1',
    name: 'Dr. Sarah Jenkins',
    specialization: 'Clinical Psychologist',
    rating: 4.9,
    fee: 80,
    bio: 'Specializing in anxiety, depression, and trauma-informed care with over 12 years of experience.',
    photoURL: 'https://images.unsplash.com/photo-1559839734-2b71f153678e?auto=format&fit=crop&q=80&w=200&h=200'
  },
  {
    uid: 'doc2',
    name: 'Dr. Michael Chen',
    specialization: 'Psychiatrist',
    rating: 4.8,
    fee: 120,
    bio: 'Expert in medication management and cognitive behavioral therapy for complex mood disorders.',
    photoURL: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=200&h=200'
  },
  {
    uid: 'doc3',
    name: 'Dr. Elena Rodriguez',
    specialization: 'Family Therapist',
    rating: 4.7,
    fee: 95,
    bio: 'Helping families and couples navigate relationship challenges and building emotional resilience.',
    photoURL: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&q=80&w=200&h=200'
  }
];

export default function Doctors() {
  const [doctors, setDoctors] = useState<Doctor[]>(MOCK_DOCTORS);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [latestAssessment, setLatestAssessment] = useState<Assessment | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchLatestAssessment = async () => {
      if (!auth.currentUser) return;
      const q = query(
        collection(db, 'assessments'),
        where('userId', '==', auth.currentUser.uid)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        const sorted = snap.docs.map(d => d.data() as Assessment).sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setLatestAssessment(sorted[0]);
      }
    };
    fetchLatestAssessment();
  }, []);

  const handleConnect = async (doctor: Doctor) => {
    setConnecting(true);
    try {
      // Create a consultation record
      const consultation: Consultation = {
        patientId: auth.currentUser?.uid || '',
        doctorId: doctor.uid,
        status: 'pending',
        patientSummary: latestAssessment?.summary || 'No assessment summary available.',
        paymentStatus: 'unpaid',
        amount: doctor.fee,
        commission: doctor.fee * 0.1,
        createdAt: new Date().toISOString()
      };

      await addDoc(collection(db, 'consultations'), consultation);
      
      // In a real app, we would trigger Stripe payment here
      // For this demo, we'll simulate success
      setTimeout(() => {
        setSuccess(true);
        setConnecting(false);
        setTimeout(() => {
          setSuccess(false);
          setSelectedDoctor(null);
        }, 3000);
      }, 1500);
    } catch (error) {
      console.error('Connection error:', error);
      setConnecting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 pb-24">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Specialists</h1>
        <p className="text-gray-500 text-sm">Find the right professional for your journey.</p>
      </header>

      {/* Search & Filter */}
      <div className="flex gap-3 mb-8">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search specialization..." 
            className="w-full bg-white border-none rounded-2xl py-4 pl-12 pr-4 text-sm shadow-sm focus:ring-2 focus:ring-emerald-500/20 outline-none"
          />
        </div>
        <button className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-gray-400 shadow-sm hover:text-emerald-600 transition-colors">
          <Filter size={20} />
        </button>
      </div>

      {/* Doctor List */}
      <div className="space-y-4">
        {doctors.map((doc) => (
          <motion.div
            key={doc.uid}
            layoutId={doc.uid}
            onClick={() => setSelectedDoctor(doc)}
            className="bg-white rounded-3xl p-5 shadow-sm flex items-center gap-5 cursor-pointer hover:shadow-md transition-shadow"
          >
            <img 
              src={doc.photoURL} 
              alt={doc.name} 
              className="w-20 h-20 rounded-2xl object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-bold text-gray-900">{doc.name}</h3>
                <div className="flex items-center gap-1 text-amber-500">
                  <Star size={14} fill="currentColor" />
                  <span className="text-xs font-bold">{doc.rating}</span>
                </div>
              </div>
              <p className="text-xs text-emerald-600 font-medium mb-2 uppercase tracking-wider">{doc.specialization}</p>
              <div className="flex items-center gap-1 text-gray-900 font-bold">
                <DollarSign size={14} />
                <span>{doc.fee}</span>
                <span className="text-[10px] text-gray-400 font-normal ml-1">/ session</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Doctor Detail Modal */}
      <AnimatePresence>
        {selectedDoctor && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedDoctor(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              layoutId={selectedDoctor.uid}
              className="relative w-full max-w-lg bg-white rounded-t-[40px] sm:rounded-[40px] p-8 pb-12 sm:pb-8 shadow-2xl overflow-hidden"
            >
              <button 
                onClick={() => setSelectedDoctor(null)}
                className="absolute right-6 top-6 w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={20} />
              </button>

              <div className="flex flex-col items-center text-center gap-6">
                <img 
                  src={selectedDoctor.photoURL} 
                  alt={selectedDoctor.name} 
                  className="w-32 h-32 rounded-[32px] object-cover shadow-lg"
                  referrerPolicy="no-referrer"
                />
                
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{selectedDoctor.name}</h2>
                  <p className="text-emerald-600 font-bold uppercase tracking-widest text-xs mt-1">{selectedDoctor.specialization}</p>
                </div>

                <div className="flex gap-8">
                  <div className="flex flex-col items-center">
                    <div className="flex items-center gap-1 text-amber-500 mb-1">
                      <Star size={18} fill="currentColor" />
                      <span className="text-lg font-bold">4.9</span>
                    </div>
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Rating</span>
                  </div>
                  <div className="w-px h-10 bg-gray-100" />
                  <div className="flex flex-col items-center">
                    <div className="flex items-center gap-1 text-gray-900 mb-1">
                      <DollarSign size={18} />
                      <span className="text-lg font-bold">{selectedDoctor.fee}</span>
                    </div>
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Fee</span>
                  </div>
                </div>

                <p className="text-gray-500 text-sm leading-relaxed max-w-sm">
                  {selectedDoctor.bio}
                </p>

                <div className="w-full pt-4">
                  <button
                    onClick={() => handleConnect(selectedDoctor)}
                    disabled={connecting || success}
                    className={cn(
                      "w-full py-5 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all active:scale-95",
                      success 
                        ? "bg-emerald-100 text-emerald-600" 
                        : "bg-emerald-600 text-white shadow-lg shadow-emerald-200 hover:bg-emerald-700"
                    )}
                  >
                    {connecting ? (
                      <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : success ? (
                      <>
                        <ShieldCheck size={20} />
                        Connected Successfully
                      </>
                    ) : (
                      <>
                        <MessageSquare size={20} />
                        Connect & Consult
                      </>
                    )}
                  </button>
                  <p className="mt-4 text-[10px] text-gray-400 font-medium">
                    Platform takes 10% commission. Secure payment powered by Stripe.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
