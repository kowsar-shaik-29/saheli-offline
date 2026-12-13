import React, { useState } from 'react';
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

interface QuickTopic {
  id: string;
  label: string;
  keywords: string[];
  response: string;
}

const OFFLINE_TOPICS: QuickTopic[] = [
  {
    id: 'offline-how',
    label: 'How does Saheli work offline?',
    keywords: ['offline', 'internet', 'storage', 'indexeddb', 'sync'],
    response:
      'SAHELI OFFLINE caches its app pages using a Service Worker and saves your demo profile, hydration logs, cycle entries, and wellness notes locally in IndexedDB. Once loaded, core pages remain accessible without internet connectivity.',
  },
  {
    id: 'hydration',
    label: 'General daily hydration habits',
    keywords: ['water', 'hydration', 'drink', 'fluid'],
    response:
      'Keeping a regular water bottle nearby and logging glasses throughout the day helps track daily hydration habits. For personal fluid intake targets—especially during pregnancy—please check with your local healthcare provider.',
  },
  {
    id: 'cycle-phases',
    label: 'Understanding menstrual cycle phases',
    keywords: ['cycle', 'period', 'menstrual', 'phase', 'luteal', 'follicular'],
    response:
      'A typical menstrual calendar is often described across four phases: Menstrual (days of bleeding), Follicular (between period and mid-cycle), Ovulatory (mid-cycle window), and Luteal (pre-menstrual days). Tracking dates locally helps you notice your own patterns.',
  },
  {
    id: 'clinic-prep',
    label: 'Preparing questions for a clinic visit',
    keywords: ['visit', 'clinic', 'checkup', 'questions', 'prepare'],
    response:
      'Before a routine check-in, it can help to write down your last cycle date or current pregnancy week, any comfort notes you recorded, and 2–3 questions you want to discuss with a qualified healthcare professional.',
  },
];

function buildOfflineReply(input: string): string {
  const normalized = input.toLowerCase();

  const matched = OFFLINE_TOPICS.find((topic) =>
    topic.keywords.some((kw) => normalized.includes(kw))
  );

  if (matched) {
    return matched.response;
  }

  return 'I am running locally in Phase 1 offline mode without external AI APIs. I cannot diagnose symptoms or recommend medicines. You can ask about offline storage, hydration tracking, cycle calendar phases, or preparing questions for a qualified healthcare professional.';
}

export const OfflineAssistantPanel: React.FC = () => {
  const { t } = useLanguage();
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'msg-welcome',
      sender: 'assistant',
      text: 'Namaste! I am your offline wellness companion preview. Ask a general question about using SAHELI OFFLINE, tracking hydration, or organizing cycle and check-in notes. (No external AI API is connected; I do not provide medical diagnoses or medicine advice.)',
      timestamp: getCurrentTimestampLabel(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');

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
                Offline Wellness Assistant
              </h1>
              <p className="text-xs text-gray-500">
                Local Phase 1 informational helper • No external AI API
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-rosebrand-50 px-3 py-1 text-xs font-semibold text-rosebrand-700">
            <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
            100% On-Device
          </span>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-2xl bg-surface-pink px-3.5 py-2.5 text-xs text-gray-700">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-rosebrand-600"
            aria-hidden="true"
          />
          <p>
            General informational responses only. Does not generate medical
            diagnoses, suggest medicines, or replace qualified clinical care.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {OFFLINE_TOPICS.map((topic) => (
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
                      <span>Saheli Local Guide</span>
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

