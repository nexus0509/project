import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import chatbotImage from '../assets/img.png';
import { readUserFromLocal } from '../domAuth/session';
import { getStudentChatMessages, sendStudentChatMessage } from '../services/chatService';

const initialMessage = {
  id: 'welcome',
  from: 'bot',
  text: 'Hi! I can help you find internships, choose a domain, or understand how to apply. What would you like to know?',
};

const getReply = (question) => {
  const value = question.toLowerCase();
  if (/internship|opportunit|job|browse|available/.test(value)) {
    return { text: 'Browse the current internship listings, filter them by domain, and open a listing to see its details.', link: '/internships', label: 'Browse internships' };
  }
  if (/apply|application|resume|cv/.test(value)) {
    return { text: 'Open an internship listing and choose Apply. Sign in or create a student account, complete the application form, and attach your resume as a PDF.', link: '/internships', label: 'Find an internship' };
  }
  if (/domain|field|category|area/.test(value)) {
    return { text: 'On the internships page, use the domain filters to explore fields such as software, data, design, and other available categories.', link: '/internships', label: 'Explore domains' };
  }
  if (/duration|month|long/.test(value)) {
    return { text: 'Each internship listing shows its duration. Check the listing details before applying; the duration you submit is saved with your application.', link: '/internships', label: 'See listings' };
  }
  if (/register|sign up|create account|account/.test(value)) {
    return { text: 'Create a student account with your name, email, and password. Then sign in to submit an internship application.', link: '/register', label: 'Create account' };
  }
  if (/login|sign in|password|forgot/.test(value)) {
    return { text: 'Sign in with your registered email and password. If you forgot your password, use the password reset option on the login page.', link: '/login', label: 'Go to login' };
  }
  if (/contact|help|support/.test(value)) {
    return { text: 'Tell me what you are trying to do—browse internships, apply, or manage your account—and I will point you to the right page.' };
  }
  return { text: 'I can help with internships, domains, applications, registration, or login. Try asking “How do I apply?”' };
};

export default function HomeChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([initialMessage]);
  const [currentUser, setCurrentUser] = useState(() => readUserFromLocal());
  const [studentMessages, setStudentMessages] = useState([]);
  const [chatError, setChatError] = useState('');
  const [sending, setSending] = useState(false);
  const messageListRef = useRef(null);
  const isStudent = currentUser?.role === 'student';

  useEffect(() => {
    const syncUser = () => {
      setCurrentUser(readUserFromLocal());
      setStudentMessages([]);
    };
    window.addEventListener('auth-change', syncUser);
    return () => window.removeEventListener('auth-change', syncUser);
  }, []);

  useEffect(() => {
    if (!isOpen || !isStudent) return undefined;
    let cancelled = false;
    const loadMessages = async () => {
      try {
        const response = await getStudentChatMessages();
        if (!cancelled) {
          setStudentMessages(response.messages || []);
          setChatError('');
        }
      } catch (error) {
        if (!cancelled) setChatError(error?.response?.data?.message || 'Could not load your chat. Please sign in again.');
      }
    };
    void loadMessages();
    const timer = window.setInterval(loadMessages, 5000);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [isOpen, isStudent]);

  useEffect(() => {
    if (isOpen && messageListRef.current) messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
  }, [isOpen, messages, studentMessages]);

  const sendMessage = async (question = input) => {
    const text = question.trim();
    if (!text) return;
    if (isStudent) {
      setSending(true);
      setChatError('');
      setInput('');
      try {
        const response = await sendStudentChatMessage(text);
        setStudentMessages((current) => [...current, response.message]);
      } catch (error) {
        setInput(text);
        setChatError(error?.response?.data?.message || 'Message could not be sent. Please try again.');
      } finally {
        setSending(false);
      }
      return;
    }
    const reply = getReply(text);
    setMessages((current) => [
      ...current,
      { id: `${Date.now()}-user`, from: 'user', text },
      { id: `${Date.now()}-bot`, from: 'bot', ...reply },
    ]);
    setInput('');
  };

  return (
    <div className="fixed bottom-20 right-5 z-50 sm:bottom-24 sm:right-7">
      <style>{`@keyframes chatbot-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-7px); } } .home-chatbot-avatar { animation: chatbot-float 2.8s ease-in-out infinite; } @media (prefers-reduced-motion: reduce) { .home-chatbot-avatar { animation: none; } }`}</style>
      {isOpen && (
        <section aria-label="Nexus assistant chat" className="mb-3 flex h-[min(640px,75vh)] w-[380px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-cyan-400/20 bg-slate-950 shadow-2xl shadow-cyan-950/50">
          <header className="flex items-center justify-between bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-3 text-white">
            <div><h2 className="font-bold">{isStudent ? 'Chat with Admin' : 'Nexus Assistant'}</h2><p className="text-xs text-cyan-50/80">{isStudent ? 'Admin replies appear in this chat' : 'Internship and account help'}</p></div>
            <button type="button" onClick={() => setIsOpen(false)} aria-label="Close chat" className="rounded-lg px-2 py-1 text-xl hover:bg-white/15">×</button>
          </header>

          <div ref={messageListRef} aria-live="polite" className="flex-1 space-y-3 overflow-y-auto p-4">
            {isStudent && studentMessages.length === 0 && <p className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-sm text-slate-300">Send a message here to chat with the admin.</p>}
            {(isStudent ? studentMessages : messages).map((message) => (
              <div key={message.id} className={`flex ${(isStudent ? message.senderRole === 'student' : message.from === 'user') ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-6 ${(isStudent ? message.senderRole === 'student' : message.from === 'user') ? 'rounded-br-md bg-indigo-600 text-white' : 'rounded-bl-md border border-slate-700 bg-slate-900 text-slate-200'}`}>
                  <p className="whitespace-pre-wrap break-words">{isStudent ? message.message : message.text}</p>
                  {isStudent && <p className="mt-1 text-[10px] opacity-60">{message.senderRole === 'admin' ? 'Admin' : 'You'} · {message.createdAt ? new Date(message.createdAt).toLocaleString() : ''}</p>}
                  {message.link && <Link to={message.link} onClick={() => setIsOpen(false)} className="mt-2 inline-flex font-semibold text-cyan-300 underline decoration-cyan-500/40 underline-offset-4 hover:text-cyan-100">{message.label} →</Link>}
                </div>
              </div>
            ))}
            {chatError && <p role="alert" className="rounded-lg bg-red-500/10 p-2 text-xs text-red-200">{chatError}</p>}
            {!isStudent && messages.length === 1 && <div className="flex flex-wrap gap-2 pt-1">{['How do I apply?', 'Browse internship domains'].map((question) => <button key={question} type="button" onClick={() => sendMessage(question)} className="rounded-full border border-cyan-500/30 px-3 py-1.5 text-xs text-cyan-100 hover:bg-cyan-500/10">{question}</button>)}</div>}
          </div>

          <form onSubmit={(event) => { event.preventDefault(); sendMessage(); }} className="flex gap-2 border-t border-slate-800 p-3">
            <input value={input} onChange={(event) => setInput(event.target.value)} aria-label="Type your message" placeholder={isStudent ? 'Message the admin...' : 'Ask about internships...'} maxLength={isStudent ? 2000 : 300} className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-400" />
            <button type="submit" disabled={!input.trim() || sending} className="rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-40">{sending ? '...' : 'Send'}</button>
          </form>
        </section>
      )}
      <button type="button" onClick={() => setIsOpen((open) => !open)} aria-expanded={isOpen} aria-label={isOpen ? 'Close assistant chat' : 'Open assistant chat'} className={`ml-auto flex h-16 w-16 items-center justify-center text-2xl transition hover:scale-105 ${isOpen ? 'rounded-full bg-gradient-to-br from-cyan-400 to-indigo-500 text-slate-950 shadow-xl shadow-cyan-950/50 ring-4 ring-slate-950/50' : 'bg-transparent text-slate-950'}`}>
        {isOpen ? '×' : <img src={chatbotImage} alt="" className="home-chatbot-avatar h-[70px] w-[70px] max-w-none object-contain drop-shadow-[0_8px_12px_rgba(34,211,238,0.35)]" />}
      </button>
    </div>
  );
}
