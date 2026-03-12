import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export const MENTAL_HEALTH_QUESTIONS = [
  {
    id: 1,
    question: "How often have you been bothered by feeling down, depressed, or hopeless over the last 2 weeks?",
    options: ["Not at all", "Several days", "More than half the days", "Nearly every day"]
  },
  {
    id: 2,
    question: "How often have you had little interest or pleasure in doing things over the last 2 weeks?",
    options: ["Not at all", "Several days", "More than half the days", "Nearly every day"]
  },
  {
    id: 3,
    question: "How often have you been bothered by trouble falling or staying asleep, or sleeping too much?",
    options: ["Not at all", "Several days", "More than half the days", "Nearly every day"]
  },
  {
    id: 4,
    question: "How often have you been bothered by feeling tired or having little energy?",
    options: ["Not at all", "Several days", "More than half the days", "Nearly every day"]
  },
  {
    id: 5,
    question: "How often have you been bothered by poor appetite or overeating?",
    options: ["Not at all", "Several days", "More than half the days", "Nearly every day"]
  },
  {
    id: 6,
    question: "How often have you been bothered by feeling bad about yourself—or that you are a failure or have let yourself or your family down?",
    options: ["Not at all", "Several days", "More than half the days", "Nearly every day"]
  },
  {
    id: 7,
    question: "How often have you been bothered by trouble concentrating on things, such as reading the newspaper or watching television?",
    options: ["Not at all", "Several days", "More than half the days", "Nearly every day"]
  },
  {
    id: 8,
    question: "How often have you been bothered by moving or speaking so slowly that other people could have noticed? Or the opposite—being so fidgety or restless that you have been moving around a lot more than usual?",
    options: ["Not at all", "Several days", "More than half the days", "Nearly every day"]
  },
  {
    id: 9,
    question: "How often have you been bothered by thoughts that you would be better off dead or of hurting yourself in some way?",
    options: ["Not at all", "Several days", "More than half the days", "Nearly every day"]
  },
  {
    id: 10,
    question: "If you checked off any problems, how difficult have these problems made it for you to do your work, take care of things at home, or get along with other people?",
    options: ["Not difficult at all", "Somewhat difficult", "Very difficult", "Extremely difficult"]
  }
];

export async function generateAssessmentSummary(answers: Record<number, string>) {
  const prompt = `Based on the following mental health assessment answers, provide a concise professional summary and risk level (low, moderate, high).
  
  Answers:
  ${MENTAL_HEALTH_QUESTIONS.map(q => `${q.question}: ${answers[q.id]}`).join('\n')}
  
  Return the result in JSON format with fields: "summary" (string) and "riskLevel" (string: low, moderate, or high).`;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          riskLevel: { type: Type.STRING, enum: ["low", "moderate", "high"] }
        },
        required: ["summary", "riskLevel"]
      }
    }
  });

  return JSON.parse(response.text);
}

export async function getChatResponse(messages: { role: string, content: string }[]) {
  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: "You are a compassionate mental health AI consultant. Your goal is to listen, provide support, and help users understand their feelings. You are not a doctor, but you can provide general guidance and encourage professional help when needed. Keep responses concise and empathetic."
    }
  });

  // Convert messages to Gemini format
  const history = messages.slice(0, -1).map(m => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.content }]
  }));

  const lastMessage = messages[messages.length - 1].content;

  const response = await chat.sendMessage({
    message: lastMessage
  });

  return response.text;
}
