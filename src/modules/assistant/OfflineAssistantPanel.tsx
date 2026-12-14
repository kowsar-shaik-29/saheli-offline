import React, { useEffect, useState } from 'react';
import {
  Bot,
  Info,
  MessageCircleHeart,
  Send,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import { AssistantMessage } from '../../types';
import { useLanguage } from '../../hooks/useLanguage';
import { getCurrentTimestampLabel } from '../../utils/dateUtils';

type TopicKey = 'offlineHow' | 'hydration' | 'cyclePhases' | 'clinicPrep';

interface QuickTopic {
  id: TopicKey;
  label: string;
  keywords: string[];
  response: string;
}

// Keyword sets are intentionally multilingual so the fully offline matcher
// works regardless of the selected interface language.
const TOPIC_KEYWORDS: Record<TopicKey, string[]> = {
  offlineHow: [
    'offline',
    'internet',
    'storage',
    'indexeddb',
    'sync',
    'ऑफ़लाइन',
    'इंटरनेट',
    'संग्रह',
    'ಆಫ್‌ಲೈನ್',
    'ಇಂಟರ್ನೆಟ್',
    'ಸಂಗ್ರಹ',
  ],
  hydration: [
    'water',
    'hydration',
    'drink',
    'fluid',
    'पानी',
    'जल',
    'नमी',
    'ನೀರು',
    'ಜಲ',
    'ದ್ರವ',
  ],
  cyclePhases: [
    'cycle',
    'period',
    'menstrual',
    'phase',
    'luteal',
    'follicular',
    'चक्र',
    'मासिक',
    'चरण',
    'ಚಕ್ರ',
    'ಮಾಸಿಕ',
    'ಹಂತ',
  ],
  clinicPrep: [
    'visit',
    'clinic',
    'checkup',
    'questions',
    'prepare',
    'क्लिनिक',
    'प्रश्न',
    'मुलाक़ात',
    'ಕ್ಲಿನಿಕ್',
    'ಪ್ರಶ್ನೆ',
    'ಭೇಟಿ',
  ],
};

const TOPIC_ORDER: TopicKey[] = [
  'offlineHow',
  'hydration',
  'cyclePhases',
  'clinicPrep',
];

export const OfflineAssistantPanel: React.FC = () => {
  const { t } = useLanguage();
  const copy = t.assistant;

  const topics: QuickTopic[] = TOPIC_ORDER.map((key) => ({
    id: key,
    label: copy.topics[key].label,
    keywords: TOPIC_KEYWORDS[key],
    response: copy.topics[key].response,
  }));

  const buildOfflineReply = (input: string): string => {
    const normalized = input.toLowerCase();

    const matched = topics.find(
      (topic) =>
        normalized.includes(topic.label.toLowerCase()) ||
        topic.keywords.some((kw) => normalized.includes(kw))
    );

    return matched ? matched.response : copy.fallback;
  };

  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'msg-welcome',
      sender: 'assistant',
      text: copy.welcome,
      timestamp: getCurrentTimestampLabel(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === 'msg-welcome'
        ? [{ ...prev[0], text: copy.welcome, timestamp: getCurrentTimestampLabel() }]
        : prev
    );
  }, [copy.welcome]);

  const submitPrompt = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: AssistantMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: getCurrentTimestampLabel(),
    };

    const replyMsg: AssistantMessage = {
      id: `bot-${Date.now() + 1}`,
      sender: 'assistant',
      text: buildOfflineReply(trimmed),
      timestamp: getCurrentTimestampLabel(),
    };

    setMessages((prev) => [...prev, userMsg, replyMsg]);
    setInputValue('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitPrompt(inputValue);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-rosebrand-100 bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rosebrand-600 text-white">
              <MessageCircleHeart className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-gray-900">
                {copy.title}
              </h1>
              <p className="text-xs text-gray-500">{copy.subtitle}</p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-rosebrand-50 px-3 py-1 text-xs font-semibold text-rosebrand-700">
            <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.onDeviceBadge}
          </span>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-2xl bg-surface-pink px-3.5 py-2.5 text-xs text-gray-700">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-rosebrand-600"
            aria-hidden="true"
          />
          <p>{copy.infoNotice}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {topics.map((topic) => (
          <button
            key={topic.id}
            type="button"
            onClick={() => submitPrompt(topic.label)}
            className="inline-flex items-center gap-1.5 rounded-full border border-rosebrand-200 bg-white px-3.5 py-2 text-xs font-semibold text-rosebrand-700 shadow-sm transition-colors hover:bg-rosebrand-50"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{topic.label}</span>
          </button>
        ))}
      </div>

      <div className="rounded-3xl border border-rosebrand-100 bg-white p-4 shadow-card sm:p-5">
        <div
          className="max-h-[420px] space-y-3 overflow-y-auto pr-1"
          aria-live="polite"
        >
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${isUser
                      ? 'rounded-br-sm bg-rosebrand-600 text-white'
                      : 'rounded-bl-sm bg-surface-muted text-gray-800'
                    }`}
                >
                  {!isUser && (
                    <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold text-rosebrand-700">
                      <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{copy.guideName}</span>
                    </div>
                  )}
                  <p>{msg.text}</p>
                  <p
                    className={`mt-1.5 text-[10px] ${isUser ? 'text-rosebrand-100' : 'text-gray-400'
                      }`}
                  >
                    {msg.timestamp}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-4"
        >
          <label htmlFor="assistant-input" className="sr-only">
            {t.accessibility.assistantInput}
          </label>
          <input
            id="assistant-input"
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={t.accessibility.assistantPlaceholder}
            className="flex-1 rounded-full border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:border-rosebrand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rosebrand-200"
          />
          <button
            type="submit"
            aria-label={t.accessibility.sendMessage}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rosebrand-600 text-white transition-colors hover:bg-rosebrand-700"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
};
