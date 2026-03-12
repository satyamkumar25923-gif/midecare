import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { User, Mail, Calendar, LogOut, Shield, ChevronRight, History, CreditCard } from 'lucide-react';
import { auth, db } from '../firebase';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { UserProfile, Assessment, Consultation } from '../types';
import { cn } from '../lib/utils';

export default function Profile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!auth.currentUser) return;

      // Fetch Profile
      const profileSnap = await getDoc(doc(db, 'users', auth.currentUser.uid));
      if (profileSnap.exists()) {
        setProfile(profileSnap.data() as UserProfile);
      }

      // Fetch Assessments
      const qA = query(collection(db, 'assessments'), where('userId', '==', auth.currentUser.uid));
      const snapA = await getDocs(qA);
      setAssessments(snapA.docs.map(d => ({ id: d.id, ...d.data() } as Assessment)));

      // Fetch Consultations
      const qC = query(collection(db, 'consultations'), where('patientId', '==', auth.currentUser.uid));
      const snapC = await getDocs(qC);
      setConsultations(snapC.docs.map(d => ({ id: d.id, ...d.data() } as Consultation)));

      setLoading(false);
    };

    fetchData();
  }, []);

  const handleLogout = () => {
    auth.signOut();
  };

  if (loading) return null;

  return (
    <div className="min-h-screen bg-gray-50 p-6 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-lg mx-auto space-y-6"
      >
        {/* Profile Header */}
        <div className="bg-white rounded-[40px] p-8 shadow-sm flex flex-col items-center text-center gap-4">
          <div className="relative">
            <img 
              src={profile?.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200&h=200'} 
              alt="Profile" 
              className="w-24 h-24 rounded-[32px] object-cover border-4 border-emerald-50"
              referrerPolicy="no-referrer"
            />
            <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-emerald-500 rounded-xl flex items-center justify-center text-white border-4 border-white">
              <Shield size={14} />
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{profile?.displayName}</h2>
            <p className="text-gray-400 text-sm font-medium">{profile?.email}</p>
          </div>
          <div className="flex gap-2">
            <span className="px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-bold uppercase tracking-widest">
              {profile?.role}
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 mb-3">
              <History size={20} />
            </div>
            <div className="text-2xl font-bold text-gray-900">{assessments.length}</div>
            <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Assessments</div>
          </div>
          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 mb-3">
              <CreditCard size={20} />
            </div>
            <div className="text-2xl font-bold text-gray-900">{consultations.length}</div>
            <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Consultations</div>
          </div>
        </div>

        {/* Menu */}
        <div className="bg-white rounded-[32px] overflow-hidden shadow-sm">
          <button className="w-full p-5 flex items-center justify-between hover:bg-gray-50 transition-colors border-b border-gray-50">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                <User size={20} />
              </div>
              <span className="font-bold text-gray-700">Account Settings</span>
            </div>
            <ChevronRight size={18} className="text-gray-300" />
          </button>
          
          <button className="w-full p-5 flex items-center justify-between hover:bg-gray-50 transition-colors border-b border-gray-50">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                <Mail size={20} />
              </div>
              <span className="font-bold text-gray-700">Notifications</span>
            </div>
            <ChevronRight size={18} className="text-gray-300" />
          </button>

          <button 
            onClick={handleLogout}
            className="w-full p-5 flex items-center justify-between hover:bg-red-50 transition-colors group"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center text-red-400 group-hover:bg-red-100 transition-colors">
                <LogOut size={20} />
              </div>
              <span className="font-bold text-red-500">Log Out</span>
            </div>
          </button>
        </div>

        <div className="text-center">
          <p className="text-[10px] text-gray-300 font-bold uppercase tracking-widest">
            Joined {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'Recently'}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
