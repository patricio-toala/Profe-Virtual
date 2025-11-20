import React, { useState, useRef, useEffect } from 'react';
import { MessageBubble } from './components/MessageBubble';
import { sendMessageToGemini } from './services/geminiService';
import { Message, LoadingState } from './types';
import { Send, Sparkles, Trash2, GraduationCap } from 'lucide-react';

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      text: '¡Hola! Soy tu Profe Virtual de Fundamentos de Programación. \n\nEstoy aquí para ayudarte a dominar la **Unidad de Arreglos y Colecciones**. ¿Tienes dudas sobre la diferencia entre un Arreglo y una Lista, o quieres practicar con algún ejercicio de diccionarios?',
      timestamp: new Date(),
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loadingState, setLoadingState] = useState<LoadingState>(LoadingState.IDLE);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loadingState]);

  const handleSendMessage = async () => {
    if (!inputText.trim() || loadingState === LoadingState.LOADING) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: inputText.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setLoadingState(LoadingState.LOADING);

    // Reset textarea height
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
    }

    try {
      const responseText = await sendMessageToGemini(messages, userMsg.text);
      
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMsg]);
      setLoadingState(LoadingState.IDLE);
    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: 'Lo siento, hubo un error al procesar tu mensaje. Por favor intenta de nuevo.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMsg]);
      setLoadingState(LoadingState.ERROR);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleClearChat = () => {
    if (confirm('¿Estás seguro de que quieres borrar la conversación?')) {
      setMessages([
        {
          id: 'welcome-reset',
          role: 'model',
          text: 'Conversación reiniciada. ¿En qué puedo ayudarte hoy con los Arreglos y Colecciones?',
          timestamp: new Date(),
        }
      ]);
    }
  };

  const adjustTextareaHeight = () => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 120)}px`;
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 overflow-hidden">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-2.5 rounded-lg text-white shadow-md">
            <GraduationCap size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">Profe Virtual</h1>
            <p className="text-xs text-slate-500 font-medium">Fundamentos de Programación: Arreglos</p>
          </div>
        </div>
        <button 
          onClick={handleClearChat}
          className="text-slate-400 hover:text-red-500 transition-colors p-2 rounded-full hover:bg-slate-100"
          title="Limpiar chat"
        >
          <Trash2 size={20} />
        </button>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-2 scrollbar-hide bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]">
        <div className="max-w-3xl mx-auto w-full">
            {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
            ))}
            
            {loadingState === LoadingState.LOADING && (
            <div className="flex justify-start w-full mb-6">
                <div className="flex gap-3 max-w-[85%]">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center shadow-sm animate-pulse">
                    <Sparkles size={20} className="text-white" />
                </div>
                <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
                </div>
            </div>
            )}
            <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <footer className="bg-white border-t border-slate-200 p-4 md:p-6 z-10">
        <div className="max-w-3xl mx-auto relative">
          <textarea
            ref={inputRef}
            value={inputText}
            onChange={(e) => {
              setInputText(e.target.value);
              adjustTextareaHeight();
            }}
            onKeyDown={handleKeyDown}
            placeholder="Pregunta sobre arrays, listas, tuplas..."
            className="w-full bg-slate-100 text-slate-800 border-0 rounded-2xl pl-5 pr-14 py-4 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all resize-none shadow-inner text-base max-h-32 min-h-[60px]"
            rows={1}
          />
          <button
            onClick={handleSendMessage}
            disabled={!inputText.trim() || loadingState === LoadingState.LOADING}
            className="absolute right-2 bottom-2.5 p-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md"
          >
            <Send size={20} />
          </button>
        </div>
        <p className="text-center text-xs text-slate-400 mt-3">
          El Profe Virtual puede cometer errores. Verifica la información importante en tus documentos PDF.
        </p>
      </footer>
    </div>
  );
}
