import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Loader2,
  Mic,
  MicOff,
  Send,
  Trash2,
} from 'lucide-react';
import { useCareer } from '../context/CareerContext';

const SUGGESTED_PROMPTS = [
  'What should I learn next this week based on my roadmap?',
  'Which skills am I missing for my target career?',
  'Suggest a project I can submit to my bookmarked hackathons.',
  'How should I adjust my roadmap if I want to focus more on AI Engineering?',
  'Explain why my current weekly tasks are prioritized this way.',
];

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: { [index: number]: { [index: number]: { transcript: string } } } }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function FormattedReply({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-2 text-sm text-slate-800 leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return null;
        const clean = trimmed.replace(/\*\*(.*?)\*\*/g, '$1');
        if (clean.startsWith('- ') || clean.startsWith('* ')) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="text-violet-700 font-bold mt-0.5">•</span>
              <span>{clean.slice(2)}</span>
            </div>
          );
        }
        return <p key={idx}>{clean}</p>;
      })}
    </div>
  );
}

export function AgentPage() {
  const { workspace, sendAgentMessage, clearChat, setActiveTab } = useCareer();
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [workspace?.chatHistory.length, sending]);

  if (!workspace) return null;

  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean(
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
        (window as unknown as Record<string, unknown>).webkitSpeechRecognition
    );

  const toggleVoice = () => {
    if (!speechSupported) return;
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const SpeechCtor =
      ((window as unknown as Record<string, unknown>).SpeechRecognition ||
        (window as unknown as Record<string, unknown>).webkitSpeechRecognition) as new () => SpeechRecognitionInstance;

    const rec = new SpeechCtor();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const handleSend = async (textToSend?: string) => {
    const content = (textToSend ?? input).trim();
    if (!content || sending) return;
    setChatError(null);
    setInput('');
    setSending(true);
    try {
      await sendAgentMessage(content);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Unable to reach AI Career Agent.');
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-9.5rem)] min-h-[540px]">
      {/* Left Context Panel */}
      <aside className="lg:col-span-4 bg-white border border-slate-200/90 rounded-2xl p-5 flex flex-col justify-between gap-4 overflow-y-auto">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-700 flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-base font-bold text-slate-900">
                Personal AI Career Agent
              </h1>
              <p className="text-xs text-slate-500">Connected to your live CareerOS state</p>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 space-y-2.5 text-xs">
            <p className="font-semibold text-slate-700">Live Context Loaded</p>
            <div className="p-3 rounded-xl bg-[#F8F7FC] space-y-1.5 text-slate-600">
              <p>
                <span className="font-semibold text-slate-800">Education:</span>{' '}
                {workspace.profile.educationLevel}
              </p>
              <p>
                <span className="font-semibold text-slate-800">Goal:</span>{' '}
                {workspace.profile.currentGoal || 'Not set yet'}
              </p>
              <p>
                <span className="font-semibold text-slate-800">Roadmap:</span>{' '}
                {workspace.roadmap
                  ? `${workspace.roadmap.milestones.filter((m) => m.completed).length}/${workspace.roadmap.milestones.length} milestones`
                  : 'Not generated'}
              </p>
              <p>
                <span className="font-semibold text-slate-800">Skill Gaps:</span>{' '}
                {workspace.skills.filter((s) => s.status !== 'Learned').length} remaining
              </p>
              <p>
                <span className="font-semibold text-slate-800">Projects:</span>{' '}
                {workspace.projects.length} active/planned
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-2">
            <p className="text-xs font-semibold text-slate-700">Suggested Prompts</p>
            {SUGGESTED_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={sending}
                onClick={() => handleSend(prompt)}
                className="w-full text-left p-2.5 rounded-xl border border-slate-200/80 hover:border-violet-400 hover:bg-violet-50/40 text-xs text-slate-700 transition-colors cursor-pointer disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => clearChat()}
          disabled={sending}
          className="inline-flex items-center justify-center gap-2 py-2 px-3 border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 rounded-xl transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Conversation</span>
        </button>
      </aside>

      {/* Main Chat Panel */}
      <section className="lg:col-span-8 bg-white border border-slate-200/90 rounded-2xl flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {workspace.chatHistory.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-4 py-3.5 ${
                  msg.role === 'user'
                    ? 'bg-slate-900 text-white text-sm'
                    : 'bg-[#F8F7FC] border border-slate-200/80'
                }`}
              >
                {msg.role === 'user' ? (
                  <p className="leading-relaxed">{msg.content}</p>
                ) : (
                  <FormattedReply text={msg.content} />
                )}

                {msg.recommendedActions && msg.recommendedActions.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-slate-200/80 space-y-2">
                    <p className="text-[11px] font-semibold text-slate-500">
                      Connected Actions
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {msg.recommendedActions.map((act, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setActiveTab(act.tab)}
                          title={act.reason}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-violet-50 border border-slate-200 hover:border-violet-300 text-xs font-semibold text-violet-800 rounded-lg transition-colors cursor-pointer"
                        >
                          <span>{act.label}</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <span className="text-[10px] text-slate-400 mt-1 px-1 tabular-nums">
                {new Date(msg.createdAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          ))}

          {sending && (
            <div className="flex items-start">
              <div className="bg-[#F8F7FC] border border-slate-200/80 rounded-2xl px-4 py-3 inline-flex items-center gap-2 text-xs text-slate-600">
                <Loader2 className="w-4 h-4 animate-spin text-violet-700" />
                <span>CareerOS Agent is analyzing your profile and roadmap...</span>
              </div>
            </div>
          )}

          {chatError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {chatError}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-slate-200/80 bg-white flex items-center gap-2.5"
        >
          {speechSupported && (
            <button
              type="button"
              onClick={toggleVoice}
              title={listening ? 'Stop voice input' : 'Speak your career question'}
              aria-label={listening ? 'Stop voice input' : 'Voice input'}
              className={`p-2.5 rounded-xl border transition-colors shrink-0 cursor-pointer ${
                listening
                  ? 'bg-red-50 border-red-300 text-red-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
          )}
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask what to learn next, how to prepare for internships, or adjust your roadmap..."
            className="flex-1 px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-600"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-violet-700 hover:bg-violet-800 disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-colors shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </section>
    </div>
  );
}
