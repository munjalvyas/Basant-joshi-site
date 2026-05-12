import React, { useState, useEffect, useRef } from 'react';
import { Send } from 'lucide-react';

const steps = [
  { id: 'greeting', type: 'message', text: 'Welcome to Desire Interiors! 👋 I am here to help you get started with your dream home project.' },
  { id: 'propertyType', type: 'options', text: 'What type of property are you looking to design?', options: ['Villa', 'Bungalow', '3-BHK Flat', '1-BHK Flat', '2-BHK Flat', 'Other'] },
  { id: 'rooms', type: 'input', text: 'How many rooms are involved in this project?' },
  { id: 'buildType', type: 'options', text: 'Is this a new build or a renovation?', options: ['New Build', 'Renovation'] },
  { id: 'designStyle', type: 'options', text: 'What is your preferred design style?', options: ['Modern', 'Minimalist', 'Traditional', 'Contemporary', 'Industrial', 'Eclectic', 'Not sure yet'] },
  { id: 'referral', type: 'options', text: 'How did you hear about us?', options: ['Google Search', 'Social Media', 'Friend/Family', 'Advertisement', 'Other'] },
  { id: 'startDate', type: 'options', text: 'When would you like to start the project?', options: ['Immediately', 'Within 1-3 months', 'Within 3-6 months', 'More than 6 months'] },
  { id: 'completionDate', type: 'options', text: 'When is your desired completion date?', options: ['As soon as possible', 'Flexible', 'Specific date in mind'] },
  { id: 'assistanceLevel', type: 'options', text: 'What level of assistance do you need?', options: ['Full Design & Execution', 'Design Consultation Only', 'Partial Assistance'] },
  { id: 'budget', type: 'options', text: 'What is your budget range for this project?', options: [] }, // Options populated dynamically
  { id: 'location', type: 'input', text: 'Which city/area is the property located in?' },
  { id: 'procurement', type: 'options', text: 'Will you need assistance with material procurement?', options: ['Yes, full assistance', 'Partial assistance', 'No, I will handle it'] },
];

const ChatBot = () => {
  const [messages, setMessages] = useState([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [responses, setResponses] = useState({});
  const [isFinished, setIsFinished] = useState(false);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (messages.length === 0) {
      handleNextStep(0);
    }
  }, []);

  const addBotMessage = (text, options = null, type = 'text') => {
    setMessages(prev => [...prev, { text, sender: 'bot', options, type }]);
  };

  const addUserMessage = (text) => {
    setMessages(prev => [...prev, { text, sender: 'user' }]);
  };

  const calculateScore = () => {
    let score = 0;
    if (['Villa', 'Bungalow'].includes(responses.propertyType)) score += 30;
    if (responses.propertyType === '3-BHK Flat') score += 20;

    if (responses.budget?.includes('1 Cr') || responses.budget?.includes('Above')) score += 40;
    else if (responses.budget?.includes('50 Lakh')) score += 20;
    else score += 10;

    if (responses.startDate === 'Immediately') score += 20;
    if (responses.assistanceLevel === 'Full Design & Execution') score += 10;

    return score;
  };

  const finishChat = (isQualified) => {
    setIsFinished(true);

    if (!isQualified) {
      addBotMessage('Thank you for sharing your details. Unfortunately, our current service offerings are optimized for larger scale projects or different budget ranges. We appreciate your interest in Desire Interiors and wish you the best with your project.', null, 'decline');
      return;
    }

    const score = calculateScore();
    const summary = `
      Project Summary:
      - Property: ${responses.propertyType}
      - Scope: ${responses.buildType}, ${responses.rooms} rooms
      - Style: ${responses.designStyle}
      - Timeline: Start ${responses.startDate}
      - Budget: ${responses.budget}
      - Location: ${responses.location}
    `;

    addBotMessage('Great! Based on your details, we are a perfect fit for your project.', null, 'success');
    addBotMessage(summary, null, 'summary');
    addBotMessage('Would you like to schedule a consultation or connect on WhatsApp?', ['Schedule Consultation', 'Start WhatsApp Chat'], 'cta');

    // Simulate API call
    console.log('Saving lead to database:', { ...responses, leadScore: score, qualified: true });
  };

  const getBudgetOptions = (propertyType) => {
    if (['Villa', 'Bungalow'].includes(propertyType)) {
      return ['Below ₹30 Lakh', '₹30 Lakh - ₹50 Lakh', '₹50 Lakh - ₹1 Crore', 'Above ₹1 Crore'];
    }
    return ['Below ₹20 Lakh', '₹20 Lakh - ₹35 Lakh', '₹35 Lakh - ₹50 Lakh', 'Above ₹50 Lakh'];
  };

  const checkDisqualification = (stepId, value) => {
    if (stepId === 'propertyType' && ['1-BHK Flat', '2-BHK Flat'].includes(value)) {
      return true;
    }
    if (stepId === 'budget') {
      if (value === 'Below ₹20 Lakh' || value === 'Below ₹30 Lakh') {
        return true;
      }
    }
    return false;
  };

  const handleNextStep = (index) => {
    if (index >= steps.length) {
      finishChat(true);
      return;
    }

    const step = steps[index];

    if (step.id === 'budget') {
      step.options = getBudgetOptions(responses.propertyType || '3-BHK Flat');
    }

    addBotMessage(step.text, step.options || null, step.type);
    setCurrentStepIndex(index);

    if (step.type === 'message') {
      setTimeout(() => handleNextStep(index + 1), 1500);
    }
  };

  const handleOptionSelect = (option) => {
    if (isFinished) {
      if (option === 'Schedule Consultation') {
        addUserMessage(option);
        addBotMessage('Redirecting to booking calendar...', null, 'system');
      } else if (option === 'Start WhatsApp Chat') {
        addUserMessage(option);
        addBotMessage('Opening WhatsApp...', null, 'system');
      }
      return;
    }

    const currentStep = steps[currentStepIndex];
    addUserMessage(option);

    const newResponses = { ...responses, [currentStep.id]: option };
    setResponses(newResponses);

    if (checkDisqualification(currentStep.id, option)) {
      setResponses(newResponses); // Ensure latest state is captured
      finishChat(false);
      // Simulate saving disqualified lead
      console.log('Saving disqualified lead:', { ...newResponses, qualified: false });
      return;
    }

    setTimeout(() => {
      handleNextStep(currentStepIndex + 1);
    }, 500);
  };

  const handleInputSubmit = (e) => {
    e.preventDefault();
    if (!inputText.trim() || isFinished) return;

    const currentStep = steps[currentStepIndex];
    if (currentStep.type !== 'input') return;

    addUserMessage(inputText);
    setResponses(prev => ({ ...prev, [currentStep.id]: inputText }));
    setInputText('');

    setTimeout(() => {
      handleNextStep(currentStepIndex + 1);
    }, 500);
  };

  return (
    <div className="w-full max-w-md bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col h-[600px] border border-gray-200">
      {/* Header */}
      <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
        <div>
          <h2 className="font-bold text-lg">Desire Interiors</h2>
          <p className="text-xs text-slate-300 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-400"></span> Online
          </p>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
        {messages.map((msg, i) => (
          <div key={i} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
            {msg.type === 'summary' ? (
              <div className="bg-white border border-gray-200 p-3 rounded-lg shadow-sm text-sm text-gray-700 whitespace-pre-line w-full max-w-[85%]">
                {msg.text}
              </div>
            ) : (
              <div
                className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                  msg.sender === 'user'
                    ? 'bg-slate-900 text-white rounded-br-sm'
                    : msg.type === 'decline'
                      ? 'bg-red-50 text-red-800 border border-red-100 rounded-bl-sm'
                      : 'bg-white text-gray-800 border border-gray-100 shadow-sm rounded-bl-sm'
                }`}
              >
                {msg.text}
              </div>
            )}

            {msg.options && (
              <div className="flex flex-wrap gap-2 mt-2 max-w-[90%]">
                {msg.options.map((opt, j) => (
                  <button
                    key={j}
                    onClick={() => handleOptionSelect(opt)}
                    className="bg-white border border-slate-200 text-slate-700 px-3 py-1.5 rounded-full text-sm hover:bg-slate-50 hover:border-slate-300 transition-colors shadow-sm"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-gray-100">
        <form onSubmit={handleInputSubmit} className="flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isFinished || steps[currentStepIndex]?.type !== 'input'}
            placeholder={
              isFinished
                ? 'Chat ended'
                : steps[currentStepIndex]?.type === 'input'
                  ? 'Type your answer...'
                  : 'Select an option above'
            }
            className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-full text-sm focus:outline-none focus:border-slate-400 focus:bg-white disabled:opacity-50 disabled:bg-gray-100"
          />
          <button
            type="submit"
            disabled={isFinished || steps[currentStepIndex]?.type !== 'input' || !inputText.trim()}
            className="p-2 bg-slate-900 text-white rounded-full hover:bg-slate-800 disabled:opacity-50 transition-colors"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatBot;
