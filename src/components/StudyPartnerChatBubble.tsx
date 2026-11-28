import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Compass,
  Loader2,
  MessageSquareText,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { useClassTrack } from '../context/ClassContext';
import { useMentor } from '../context/MentorContext';
import { CLASS_TRACKS } from '../data/syllabusCatalog';
import { askStudyPartner } from '../services/apiClient';
import { DOMAIN_META } from '../types/aptitude';
import {
  buildQuickStudyPrompts,
  StudyPartnerChatTurn,
} from '../utils/studyPartner';

export function StudyPartnerChatBubble() {
  const { activeClass } = useClassTrack();
  const { mentorMode, toggleMentorMode, activeLabQuestion } = useMentor();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<StudyPartnerChatTurn[]>([]);
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [lastFailedMessage, setLastFailedMessage] = useState<string | null>(null);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const activeClassLabel = CLASS_TRACKS[activeClass].shortLabel;
  const quickPrompts = useMemo(
    () => buildQuickStudyPrompts(activeLabQuestion, mentorMode, activeClassLabel),
    [activeLabQuestion, mentorMode, activeClassLabel]
  );

  useEffect(() => {
    if (isOpen) {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isSending, isOpen]);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const sendQuestion = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isSending) return;

    const priorHistory = messages.slice(-10);
    const nextMessages: StudyPartnerChatTurn[] = [
      ...messages,
      { role: 'user', text: trimmed },
    ];

    setMessages(nextMessages);
    setDraft('');
    setErrorText(null);
    setLastFailedMessage(null);
    setIsSending(true);

    try {
      const response = await askStudyPartner({
        message: trimmed,
        history: priorHistory,
        mentorMode,
        questionContext: activeLabQuestion,
      });

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: response.reply },
      ]);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Study Partner could not answer right now.';
      setErrorText(message);
      setLastFailedMessage(trimmed);
      // Roll back the unsent user message from history so retrying doesn't duplicate it
      setMessages(messages);
      setDraft(trimmed);
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuestion(draft);
  };

  const handleClearChat = () => {
    setMessages([]);
    setErrorText(null);
    setLastFailedMessage(null);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3 print:hidden">
      {isOpen && (
        <section
          aria-label="Study Partner AI chat"
          className="w-[min(24.5rem,calc(100vw-2rem))] max-h-[min(34rem,calc(100vh-6rem))] bg-white dark:bg-[#191B17] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-lg shadow-xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-[#EFECE5] dark:border-[#262924] bg-[#FAF9F5] dark:bg-[#151714] flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center gap-2">
                <Compass
                  className="w-4 h-4 text-[#134E4A] dark:text-[#2DD4BF] shrink-0"
                  aria-hidden="true"
                />
                <h2 className="font-display text-sm font-semibold text-[#18181B] dark:text-[#F3F1EA]">
                  Study Partner
                </h2>
                <span aria-hidden="true" className="text-[#C4BFB2] dark:text-[#4A4E45]">
                  ·
                </span>
                <button
                  type="button"
                  onClick={toggleMentorMode}
                  title="Toggle Mentor step-by-step scaffolding"
                  className={`text-[11px] font-medium hover:underline underline-offset-4 cursor-pointer ${
                    mentorMode
                      ? 'text-[#134E4A] dark:text-[#2DD4BF]'
                      : 'text-[#6B6A62] dark:text-[#8D8A7F]'
                  }`}
                >
                  {mentorMode ? 'Mentor Mode On' : 'Standard Guide'}
                </button>
              </div>
              <p className="text-[11px] text-[#6B6A62] dark:text-[#8D8A7F] truncate">
                {activeLabQuestion
                  ? `${DOMAIN_META[activeLabQuestion.domain].shortName} · ${activeLabQuestion.moduleLabel}`
                  : 'Skill Lab Quantitative Tutor'}
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearChat}
                  aria-label="Reset Study Partner conversation"
                  title="New conversation"
                  className="p-1.5 rounded-md text-[#6B6A62] dark:text-[#8D8A7F] hover:text-[#18181B] dark:hover:text-[#F3F1EA] hover:bg-[#EFECE5] dark:hover:bg-[#232620] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close Study Partner chat"
                className="p-1.5 rounded-md text-[#6B6A62] dark:text-[#8D8A7F] hover:text-[#18181B] dark:hover:text-[#F3F1EA] hover:bg-[#EFECE5] dark:hover:bg-[#232620] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Active Question Context Strip */}
          {activeLabQuestion && (
            <div className="px-4 py-2.5 border-b border-[#EFECE5] dark:border-[#262924] bg-white dark:bg-[#191B17] space-y-1">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-semibold text-[#134E4A] dark:text-[#2DD4BF] truncate">
                  Active Question: {activeLabQuestion.title}
                </span>
                <span className="font-mono text-[#6B6A62] dark:text-[#8D8A7F] shrink-0">
                  {activeLabQuestion.tier === 'challenge' ? 'Challenging' : 'Core'}
                </span>
              </div>
              <p className="text-[11px] text-[#57564F] dark:text-[#A3A095] line-clamp-2 leading-snug">
                {activeLabQuestion.prompt}
              </p>
            </div>
          )}

          {/* Conversation Thread */}
          <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3 min-h-[180px] max-h-[300px]">
            {messages.length === 0 ? (
              <div className="space-y-3">
                <div className="p-3 rounded-md bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] text-xs text-[#3F3E38] dark:text-[#D6D3C8] leading-relaxed">
                  Stuck on this lab problem? Ask for a gentle clarification, a breakdown of step 1,
                  or an alternative example with different numbers — without spoiling the final
                  answer.
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-medium text-[#6B6A62] dark:text-[#8D8A7F]">
                    Quick prompts
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {quickPrompts.map((qp) => (
                      <button
                        key={qp.id}
                        type="button"
                        disabled={isSending}
                        onClick={() => void sendQuestion(qp.message)}
                        className="px-2.5 py-1.5 text-[11px] font-medium text-[#134E4A] dark:text-[#2DD4BF] bg-[#FAF9F5] dark:bg-[#151714] border border-[#DEDAD0] dark:border-[#2C2F29] rounded-md hover:border-[#134E4A] dark:hover:border-[#2DD4BF] transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {qp.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <>
                {messages.map((turn, idx) => (
                  <div
                    key={idx}
                    className={`flex ${turn.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-md px-3 py-2 text-xs leading-relaxed whitespace-pre-line ${
                        turn.role === 'user'
                          ? 'bg-[#134E4A] dark:bg-[#0F766E] text-[#FAF9F6]'
                          : 'bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] text-[#18181B] dark:text-[#F3F1EA]'
                      }`}
                    >
                      {turn.text}
                    </div>
                  </div>
                ))}

                {isSending && (
                  <div className="flex justify-start">
                    <div className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-xs bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] text-[#57564F] dark:text-[#A3A095]">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#134E4A] dark:text-[#2DD4BF]" aria-hidden="true" />
                      <span>Thinking through the steps...</span>
                    </div>
                  </div>
                )}

                {!isSending && messages.length > 0 && (
                  <div className="pt-1 flex flex-wrap gap-1.5">
                    {quickPrompts.slice(0, 2).map((qp) => (
                      <button
                        key={qp.id}
                        type="button"
                        onClick={() => void sendQuestion(qp.message)}
                        className="px-2 py-1 text-[11px] font-medium text-[#57564F] dark:text-[#A3A095] bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-md hover:text-[#134E4A] dark:hover:text-[#2DD4BF] hover:border-[#134E4A] dark:hover:border-[#2DD4BF] transition-colors cursor-pointer"
                      >
                        {qp.label}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}

            {errorText && (
              <div
                role="alert"
                className="p-2.5 rounded-md bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 text-[11px] text-rose-800 dark:text-rose-200 space-y-1.5"
              >
                <p>{errorText}</p>
                {lastFailedMessage && (
                  <button
                    type="button"
                    onClick={() => void sendQuestion(lastFailedMessage)}
                    className="font-semibold underline underline-offset-4 cursor-pointer"
                  >
                    Retry question
                  </button>
                )}
              </div>
            )}
            <div ref={listEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-[#EFECE5] dark:border-[#262924] bg-white dark:bg-[#191B17] flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={600}
              disabled={isSending}
              placeholder="Ask where you’re stuck or request an example..."
              aria-label="Ask Study Partner a question"
              className="flex-1 min-w-0 px-3 py-2 text-xs bg-[#FAF9F5] dark:bg-[#151714] border border-[#D6D2C7] dark:border-[#32352E] rounded-md text-[#18181B] dark:text-[#F3F1EA] placeholder:text-[#8C8A80] dark:placeholder:text-[#6E6C64] focus:outline-none focus:border-[#134E4A] dark:focus:border-[#2DD4BF]"
            />
            <button
              type="submit"
              disabled={isSending || !draft.trim()}
              aria-label="Send message to Study Partner"
              className="inline-flex items-center justify-center px-3 py-2 text-xs font-semibold text-[#FAF9F6] bg-[#134E4A] dark:bg-[#0F766E] rounded-md hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Minimize Study Partner' : 'Open Study Partner AI chat'}
        className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-lg bg-[#134E4A] dark:bg-[#0F766E] text-[#FAF9F6] border border-[#0F3F3C] dark:border-[#115E59] shadow-lg hover:bg-[#0F3F3C] dark:hover:bg-[#0D9488] transition-colors cursor-pointer"
      >
        <MessageSquareText className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span className="text-xs font-semibold whitespace-nowrap">Study Partner</span>
        {activeLabQuestion && (
          <span className="hidden sm:inline font-mono text-[11px] text-[#CCFBF1] border-l border-white/25 pl-2 whitespace-nowrap">
            {mentorMode ? 'Mentor On' : 'Ask Help'}
          </span>
        )}
      </button>
    </div>
  );
}
