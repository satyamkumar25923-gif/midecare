import React from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { PieChart, Pie, Cell, ResponsiveContainer, Label } from 'recharts';
import { AlertCircle, CheckCircle2, Info, ArrowRight, ShieldAlert, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Results() {
  const location = useLocation();
  const navigate = useNavigate();
  const assessment = location.state?.assessment;

  if (!assessment) {
    return (
      <div className="h-screen flex flex-col items-center justify-center p-8 text-center">
        <Info size={48} className="text-gray-300 mb-4" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">No Results Found</h2>
        <p className="text-gray-500 mb-6">Please complete the assessment first.</p>
        <Link to="/assessment" className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold">
          Start Assessment
        </Link>
      </div>
    );
  }

  const { score, riskLevel, summary } = assessment;

  // Chart data
  const data = [
    { name: 'Score', value: score },
    { name: 'Remaining', value: 30 - score },
  ];

  const COLORS = {
    low: '#10b981',
    moderate: '#f59e0b',
    high: '#ef4444'
  };

  const riskInfo = {
    low: {
      icon: CheckCircle2,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      label: 'Low Risk',
      desc: 'Your mental health indicators are within a healthy range.'
    },
    moderate: {
      icon: AlertCircle,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      label: 'Moderate Risk',
      desc: 'You may be experiencing some significant mental health challenges.'
    },
    high: {
      icon: ShieldAlert,
      color: 'text-red-600',
      bg: 'bg-red-50',
      label: 'High Risk',
      desc: 'Your indicators suggest you may need immediate professional support.'
    }
  }[riskLevel as 'low' | 'moderate' | 'high'];

  return (
    <div className="min-h-screen bg-gray-50 p-6 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-lg mx-auto space-y-6"
      >
        <header className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Assessment Results</h1>
          <p className="text-gray-500">Completed on {new Date(assessment.createdAt).toLocaleDateString()}</p>
        </header>

        {/* Score Chart */}
        <div className="bg-white rounded-3xl p-8 shadow-sm flex flex-col items-center">
          <div className="h-64 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={100}
                  startAngle={180}
                  endAngle={0}
                  paddingAngle={0}
                  dataKey="value"
                >
                  <Cell fill={COLORS[riskLevel as keyof typeof COLORS]} />
                  <Cell fill="#f3f4f6" />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pt-10">
              <span className="text-5xl font-black text-gray-900">{score}</span>
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Total Score</span>
            </div>
          </div>
          
          <div className={cn(
            "w-full p-4 rounded-2xl flex items-center gap-4",
            riskInfo.bg
          )}>
            <riskInfo.icon className={riskInfo.color} size={24} />
            <div>
              <h3 className={cn("font-bold", riskInfo.color)}>{riskInfo.label}</h3>
              <p className="text-xs text-gray-600">{riskInfo.desc}</p>
            </div>
          </div>
        </div>

        {/* AI Summary */}
        <div className="bg-white rounded-3xl p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-emerald-600">
            <Sparkles size={18} />
            <h3 className="font-bold uppercase tracking-wider text-xs">AI Insights</h3>
          </div>
          <p className="text-gray-700 text-sm leading-relaxed italic">
            "{summary}"
          </p>
        </div>

        {/* Recommendations */}
        {(riskLevel === 'moderate' || riskLevel === 'high') && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-emerald-600 rounded-3xl p-8 text-white shadow-lg shadow-emerald-200"
          >
            <h3 className="text-xl font-bold mb-2">Recommended Action</h3>
            <p className="text-emerald-50 text-sm mb-6">
              Based on your results, we recommend consulting with one of our specialized mental health professionals.
            </p>
            <button
              onClick={() => navigate('/doctors')}
              className="w-full bg-white text-emerald-600 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-emerald-50 transition-colors"
            >
              Find a Doctor
              <ArrowRight size={18} />
            </button>
          </motion.div>
        )}

        <button
          onClick={() => navigate('/assessment')}
          className="w-full py-4 text-gray-400 font-bold text-sm hover:text-gray-600 transition-colors"
        >
          Retake Assessment
        </button>
      </motion.div>
    </div>
  );
}
