import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Message } from '../types';
import { Bot, User, Copy, Check } from 'lucide-react';

interface MessageBubbleProps {
  message: Message;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[85%] md:max-w-[75%] gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center shadow-sm ${
          isUser ? 'bg-blue-600 text-white' : 'bg-emerald-600 text-white'
        }`}>
          {isUser ? <User size={20} /> : <Bot size={20} />}
        </div>

        {/* Message Content */}
        <div className={`relative p-4 rounded-2xl shadow-md text-sm md:text-base overflow-hidden group ${
          isUser 
            ? 'bg-blue-600 text-white rounded-tr-none' 
            : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none'
        }`}>
          
          {/* Copy Button (only for AI messages) */}
          {!isUser && (
            <button 
              onClick={handleCopy}
              className="absolute top-2 right-2 p-1.5 text-slate-400 hover:text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-50 rounded-md"
              title="Copiar respuesta"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
            </button>
          )}

          <div className={`prose ${isUser ? 'prose-invert' : 'prose-slate'} max-w-none`}>
            <ReactMarkdown
              components={{
                code({ node, inline, className, children, ...props }: any) {
                  return !inline ? (
                    <div className="bg-slate-900 text-slate-50 rounded-md p-3 my-2 overflow-x-auto text-xs md:text-sm font-mono">
                      {children}
                    </div>
                  ) : (
                    <code className={`${isUser ? 'bg-blue-700' : 'bg-slate-100 text-pink-600'} px-1 py-0.5 rounded font-mono text-sm`} {...props}>
                      {children}
                    </code>
                  );
                },
                p({ children }) {
                  return <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>;
                },
                ul({ children }) {
                    return <ul className="list-disc list-inside mb-2 space-y-1">{children}</ul>
                },
                ol({ children }) {
                    return <ol className="list-decimal list-inside mb-2 space-y-1">{children}</ol>
                }
              }}
            >
              {message.text}
            </ReactMarkdown>
          </div>
          
          <div className={`text-xs mt-2 ${isUser ? 'text-blue-200' : 'text-slate-400'}`}>
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
      </div>
    </div>
  );
};
