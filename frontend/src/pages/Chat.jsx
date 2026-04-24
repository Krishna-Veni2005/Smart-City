import React, { useState } from 'react';
import useAuthStore from '../store/authStore';
import useChatStore from '../store/chatStore';
import { auth } from '../firebase';

export default function Chat() {
  const { user } = useAuthStore();
  const { messages, modelProvider, setModelProvider, sendMessage } = useChatStore();
  const [inputText, setInputText] = useState('');

  const handleSend = async () => {
    if (!inputText.trim()) return;
    const token = await auth.currentUser?.getIdToken() || '';
    sendMessage(inputText, token);
    setInputText('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex h-[calc(100vh-80px)] flex-col rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden m-8">
      <header className="flex items-center justify-between border-b border-slate-200 p-4 bg-slate-50">
        <h2 className="text-xl font-bold text-slate-800">AI Assistant</h2>
        <select 
          value={modelProvider}
          onChange={(e) => setModelProvider(e.target.value)}
          className="rounded-md border border-slate-300 px-3 py-1 text-sm bg-white text-slate-700 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          <option value="claude">Claude (Anthropic)</option>
          <option value="openai">GPT-4o (OpenAI)</option>
          <option value="gemini">Gemini (Google)</option>
        </select>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-slate-500">
            Send a message to start chatting with your city assistant.
          </div>
        ) : (
          messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[70%] rounded-2xl px-4 py-3 shadow-sm ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-slate-100 text-slate-800 rounded-bl-none'}`}>
                <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                {msg.receiving && <span className="inline-block w-2 h-4 bg-slate-400 animate-pulse ml-1 align-bottom"></span>}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="border-t border-slate-200 p-4 bg-white">
        <div className="flex items-end gap-2">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about city services, bills, or navigation..."
            className="flex-1 resize-none rounded-xl border border-slate-300 p-3 max-h-32 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            rows="1"
          />
          <button 
            onClick={handleSend}
            disabled={!inputText.trim()}
            className="flex h-[50px] w-[50px] items-center justify-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600"
          >
            {/* Send Icon */}
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
          </button>
        </div>
      </div>
    </div>
  );
}
