import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, ChevronLeft, ClipboardCheck, Sparkles } from 'lucide-react';
import { MENTAL_HEALTH_QUESTIONS, generateAssessmentSummary } from '../services/gemini';
import { db, auth } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { cn } from '../lib/utils';

export default function Assessment() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleAnswer = (option: string) => {
    setAnswers(prev => ({ ...prev, [MENTAL_HEALTH_QUESTIONS[currentQuestion].id]: option }));
    if (currentQuestion < MENTAL_HEALTH_QUESTIONS.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length < MENTAL_HEALTH_QUESTIONS.length) return;
    
    setLoading(true);
    try {
      const { summary, riskLevel } = await generateAssessmentSummary(answers);
      
      // Calculate a simple score (0-30 based on options)
      // Options are usually: Not at all (0), Several days (1), More than half (2), Nearly every day (3)
      const scoreMap: Record<string, number> = {
        "Not at all": 0,
        "Several days": 1,
        "More than half the days": 2,
        "Nearly every day": 3,
        "Not difficult at all": 0,
        "Somewhat difficult": 1,
        "Very difficult": 2,
        "Extremely difficult": 3
      };

      const totalScore = Object.values(answers).reduce((acc, val) => acc + (scoreMap[val] || 0), 0);

      const assessmentData = {
        userId: auth.currentUser?.uid,
        score: totalScore,
        riskLevel,
        answers,
        summary,
        createdAt: new Date().toISOString()
      };

      await addDoc(collection(db, 'assessments'), assessmentData);
      navigate('/results', { state: { assessment: assessmentData } });
    } catch (error) {
      console.error('Assessment error:', error);
    } finally {
      setLoading(false);
    }
  };

  const progress = ((currentQuestion + 1) / MENTAL_HEALTH_QUESTIONS.length) * 100;

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center p-8 bg-emerald-50 text-center">
        <div className="w-24 h-24 relative mb-8">
          <div className="absolute inset-0 border-4 border-emerald-200 rounded-full" />
          <div className="absolute inset-0 border-4 border-emerald-600 rounded-full border-t-transparent animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center text-emerald-600">
            <Sparkles size={32} />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Analyzing Your Answers</h2>
        <p className="text-gray-500">Our AI is generating a personalized mental health summary for you...</p>
      </div>
    );
  }

  const q = MENTAL_HEALTH_QUESTIONS[currentQuestion];

  return (
    <div className="min-h-screen bg-white p-6 flex flex-col">
      <header className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-emerald-600">
            <ClipboardCheck size={20} />
            <span className="font-bold uppercase tracking-wider text-xs">Self-Assessment</span>
          </div>
          <span className="text-xs font-bold text-gray-400">
            {currentQuestion + 1} / {MENTAL_HEALTH_QUESTIONS.length}
          </span>
        </div>
        <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className="h-full bg-emerald-500"
          />
        </div>
      </header>

      <div className="flex-1 flex flex-col justify-center max-w-lg mx-auto w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
          >
            <h1 className="text-2xl font-bold text-gray-900 leading-tight">
              {q.question}
            </h1>

            <div className="space-y-3">
              {q.options.map((option) => (
                <button
                  key={option}
                  onClick={() => handleAnswer(option)}
                  className={cn(
                    "w-full p-5 rounded-2xl text-left font-medium transition-all flex items-center justify-between group",
                    answers[q.id] === option
                      ? "bg-emerald-600 text-white shadow-lg shadow-emerald-200"
                      : "bg-gray-50 text-gray-700 hover:bg-gray-100"
                  )}
                >
                  {option}
                  <ChevronRight 
                    size={18} 
                    className={cn(
                      "transition-transform group-hover:translate-x-1",
                      answers[q.id] === option ? "text-white" : "text-gray-300"
                    )} 
                  />
                </button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <footer className="mt-10 flex justify-between items-center">
        <button
          onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
          disabled={currentQuestion === 0}
          className="p-4 rounded-2xl text-gray-400 hover:text-gray-600 disabled:opacity-0 transition-all"
        >
          <ChevronLeft size={24} />
        </button>
        
        {currentQuestion === MENTAL_HEALTH_QUESTIONS.length - 1 && answers[q.id] && (
          <button
            onClick={handleSubmit}
            className="bg-emerald-600 text-white font-bold py-4 px-10 rounded-2xl shadow-lg shadow-emerald-200 active:scale-95 transition-all"
          >
            Get Results
          </button>
        )}
      </footer>
    </div>
  );
}
