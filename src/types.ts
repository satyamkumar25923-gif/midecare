export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: 'patient' | 'doctor' | 'admin';
  createdAt: string;
}

export interface Assessment {
  id?: string;
  userId: string;
  score: number;
  riskLevel: 'low' | 'moderate' | 'high';
  answers: Record<number, string>;
  summary: string;
  createdAt: string;
}

export interface Doctor {
  uid: string;
  name: string;
  specialization: string;
  rating: number;
  fee: number;
  bio: string;
  photoURL: string;
}

export interface Consultation {
  id?: string;
  patientId: string;
  doctorId: string;
  status: 'pending' | 'active' | 'completed' | 'cancelled';
  patientSummary: string;
  paymentStatus: 'unpaid' | 'paid';
  amount: number;
  commission: number;
  createdAt: string;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}
