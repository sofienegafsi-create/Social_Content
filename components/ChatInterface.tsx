import React, { useRef, useEffect } from 'react';
import { ChatMessage, Platform } from '../types';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  onAction: (messageId: string, type: string, payload?: any) => void;
  isProcessing: boolean;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages, onSendMessage, onAction, isProcessing }) => {
  const [input, setInput] = React.useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isProcessing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isProcessing) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  const getPlatformColor = (p: Platform) => {
    switch (p) {
      case Platform.Instagram: return 'bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500 text-white';
      case Platform.Facebook: return 'bg-blue-600 text-white';
      case Platform.TikTok: return 'bg-black text-white border border-gray-700';
      case Platform.LinkedIn: return 'bg-blue-700 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden relative">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6 bg-white scrollbar-thin scrollbar-thumb-gray-200">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-gray-400">
            <div className="w-16 h-16 bg-red-50 text-[#EF3344] rounded-full flex items-center justify-center mb-4">
               <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/></svg>
            </div>
            <p className="font-medium text-gray-900">Assistant Eskimo</p>
            <p className="text-sm mt-1 max-w-xs text-center">Demandez-moi de créer des visuels ou des légendes pour vos glaces.</p>
            <div className="mt-6 flex gap-2">
               <button onClick={() => setInput("Génère une photo lifestyle d'été")} className="text-xs bg-gray-50 hover:bg-gray-100 border border-gray-200 px-3 py-1.5 rounded-full transition-colors">📸 Photo Lifestyle</button>
               <button onClick={() => setInput("Crée une vidéo publicitaire rafraîchissante")} className="text-xs bg-gray-50 hover:bg-gray-100 border border-gray-200 px-3 py-1.5 rounded-full transition-colors">🎥 Vidéo Promo</button>
            </div>
          </div>
        )}
        
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'model' && (
               <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-[#EF3344] mr-2 flex-shrink-0 mt-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"/></svg>
               </div>
            )}

            <div 
              className={`max-w-[85%] rounded-2xl p-4 shadow-sm transition-all ${
                msg.role === 'user' 
                  ? 'bg-gray-900 text-white rounded-br-none' 
                  : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none'
              }`}
            >
              {/* Media Display */}
              {msg.media && (
                <div className="mb-3 rounded-lg overflow-hidden border border-gray-200 bg-gray-50 relative group">
                  {msg.media.type === 'image' && (
                    <img src={`data:image/png;base64,${msg.media.url}`} alt="Generated" className="w-full h-auto" />
                  )}
                  {msg.media.type === 'video' && (
                    <video controls src={msg.media.url} className="w-full h-auto" autoPlay loop muted />
                  )}
                </div>
              )}
              
              {/* Message Text */}
              {msg.text && (
                 <div className={`whitespace-pre-wrap text-sm leading-relaxed ${msg.uiState === 'review_draft' ? 'italic bg-gray-50 p-3 rounded border border-gray-100' : ''}`}>
                    {msg.text}
                 </div>
              )}

              {/* === WORKFLOW UI === */}

              {/* Step 1: Validate Image */}
              {msg.media?.type === 'image' && msg.uiState === 'display_image' && (
                <div className="mt-3">
                  <button 
                    onClick={() => onAction(msg.id, 'validate_media')}
                    className="w-full bg-[#EF3344] hover:bg-red-700 text-white text-sm font-semibold py-2 px-4 rounded-lg flex items-center justify-center transition-colors shadow-sm"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/></svg>
                    Valider & Créer un post
                  </button>
                </div>
              )}

              {/* Step 2: Select Platform */}
              {msg.uiState === 'select_platform' && (
                <div className="mt-3 space-y-2">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Choisir le réseau :</p>
                  <div className="grid grid-cols-3 gap-2">
                    {[Platform.Instagram, Platform.Facebook, Platform.TikTok].map(p => (
                      <button
                        key={p}
                        onClick={() => onAction(msg.id, 'select_platform', p)}
                        className={`py-2 px-1 rounded-lg text-xs font-medium flex flex-col items-center justify-center space-y-1 transition-transform hover:scale-105 ${getPlatformColor(p)}`}
                      >
                         <span>{p}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 3: Connect Account */}
              {msg.uiState === 'connect_account' && msg.selectedPlatform && (
                <div className="mt-3 bg-gray-50 p-3 rounded-lg border border-gray-200 text-center space-y-3">
                  <p className="text-xs text-gray-600">Vous avez choisi <strong>{msg.selectedPlatform}</strong>.</p>
                  <button
                    onClick={() => onAction(msg.id, 'connect_account')}
                    className="w-full bg-gray-900 text-white text-xs font-bold py-2 px-4 rounded-lg hover:bg-gray-800 flex items-center justify-center"
                  >
                     <svg className="w-3 h-3 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"/></svg>
                     Se connecter au compte
                  </button>
                </div>
              )}

              {/* Step 4: Ready to Generate Draft */}
              {msg.uiState === 'ready_to_generate' && (
                <div className="mt-3 bg-green-50 p-3 rounded-lg border border-green-100 text-center space-y-2">
                  <div className="flex items-center justify-center text-green-700 text-xs font-bold">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                    Connecté : {msg.connectedAccount}
                  </div>
                  <button
                    onClick={() => onAction(msg.id, 'generate_draft')}
                    className="w-full bg-[#EF3344] hover:bg-red-700 text-white text-xs font-bold py-2 px-4 rounded-lg transition-colors"
                  >
                     Rédiger la légende
                  </button>
                </div>
              )}

              {/* Step 5: Review & Publish */}
              {msg.uiState === 'review_draft' && msg.connectedAccount && (
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <div className="flex items-center justify-between mb-2">
                     <span className="text-xs text-gray-400">Prêt à publier sur {msg.selectedPlatform}</span>
                     <span className="text-xs font-mono text-gray-500">{msg.connectedAccount}</span>
                  </div>
                  <button
                    onClick={() => onAction(msg.id, 'publish')}
                    className="w-full bg-gradient-to-r from-[#EF3344] to-red-700 hover:from-red-600 hover:to-red-800 text-white text-sm font-bold py-2 px-4 rounded-lg shadow-md transform transition hover:-translate-y-0.5"
                  >
                     Publier maintenant
                  </button>
                </div>
              )}

              {/* Step 6: Published */}
              {msg.uiState === 'published' && (
                 <div className="mt-3 bg-green-100 text-green-800 text-xs font-bold py-2 px-4 rounded-lg text-center flex items-center justify-center">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/></svg>
                    Publié avec succès !
                 </div>
              )}
              
              {/* Thinking Indicator */}
              {msg.isThinking && (
                 <div className="flex space-x-2 items-center mt-2 pl-1">
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0s'}}></div>
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div>
                 </div>
              )}
            </div>
          </div>
        ))}
        
        {isProcessing && (
           <div className="flex justify-start">
             <div className="bg-white border border-gray-200 shadow-sm rounded-2xl p-3 text-xs text-gray-500 italic animate-pulse flex items-center ml-10">
               <svg className="w-4 h-4 mr-2 text-[#EF3344] animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/></svg>
               L'agent travaille...
             </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-gray-100">
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Écrivez un message..."
            disabled={isProcessing}
            className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-4 pr-12 py-3 focus:outline-none focus:ring-2 focus:ring-[#EF3344] focus:border-transparent text-sm disabled:opacity-50 transition-all caret-[#EF3344]"
          />
          <button
            type="submit"
            disabled={isProcessing || !input.trim()}
            className="absolute right-2 p-1.5 bg-[#EF3344] text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:bg-gray-400 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
};