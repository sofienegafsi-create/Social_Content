import React, { useState } from 'react';
import { KnowledgeItem } from '../types';
import { FileUpload } from './FileUpload';

interface KnowledgeBaseProps {
  items: KnowledgeItem[];
  onAddItem: (item: KnowledgeItem) => void;
  onRemoveItem: (id: string) => void;
}

export const KnowledgeBase: React.FC<KnowledgeBaseProps> = ({ items, onAddItem, onRemoveItem }) => {
  const [isAddingText, setIsAddingText] = useState(false);
  const [newTextTitle, setNewTextTitle] = useState('');
  const [newTextContent, setNewTextContent] = useState('');

  const handleAddText = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTextTitle && newTextContent) {
      onAddItem({
        id: Date.now().toString(),
        type: 'text',
        name: newTextTitle,
        content: newTextContent
      });
      setIsAddingText(false);
      setNewTextTitle('');
      setNewTextContent('');
    }
  };

  const handleImageUpload = (files: { base64: string, file: File }[]) => {
    files.forEach(f => {
      onAddItem({
        id: Date.now().toString() + Math.random(),
        type: 'image',
        name: f.file.name,
        content: f.base64
      });
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-full">
      <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
        <div>
          <h3 className="font-semibold text-gray-900">Base de Connaissances</h3>
          <p className="text-xs text-gray-500">Données & Assets de marque</p>
        </div>
        <span className="text-xs bg-red-100 text-[#EF3344] px-2 py-1 rounded-full">{items.length}</span>
      </div>

      <div className="p-4 flex-1 overflow-y-auto space-y-4">
        
        {/* Helper Text */}
        {items.length === 0 && !isAddingText && (
           <div className="text-center py-8 text-gray-400 border-2 border-dashed border-gray-100 rounded-lg">
              <p className="text-sm">Ajoutez des directives ou des logos.</p>
              <p className="text-xs mt-1">L'IA utilisera ces infos pour générer du contenu.</p>
           </div>
        )}

        {/* List Items */}
        {items.map(item => (
          <div key={item.id} className="group relative border border-gray-200 rounded-lg p-3 hover:shadow-sm transition-all bg-white">
            <button 
              onClick={() => onRemoveItem(item.id)}
              className="absolute top-2 right-2 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>

            <div className="flex items-start gap-3">
              {item.type === 'text' ? (
                <div className="w-10 h-10 rounded bg-yellow-50 text-yellow-600 flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                </div>
              ) : (
                <div className="w-10 h-10 rounded bg-gray-100 overflow-hidden border border-gray-200 flex-shrink-0">
                  <img src={`data:image/png;base64,${item.content}`} alt={item.name} className="w-full h-full object-cover" />
                </div>
              )}
              
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium text-gray-900 truncate">{item.name}</h4>
                {item.type === 'text' && (
                  <p className="text-xs text-gray-500 line-clamp-2 mt-0.5">{item.content}</p>
                )}
                {item.type === 'image' && (
                  <p className="text-[10px] text-gray-400 mt-0.5">Image Asset</p>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Add Text Form */}
        {isAddingText ? (
          <form onSubmit={handleAddText} className="border border-red-100 bg-red-50 rounded-lg p-3 space-y-2">
            <input 
              type="text" 
              placeholder="Titre (ex: Ton de voix)" 
              className="w-full text-sm border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-[#EF3344]"
              value={newTextTitle}
              onChange={e => setNewTextTitle(e.target.value)}
              autoFocus
            />
            <textarea 
              placeholder="Contenu (ex: Toujours utiliser le tutoiement...)" 
              className="w-full text-sm border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-[#EF3344] h-20"
              value={newTextContent}
              onChange={e => setNewTextContent(e.target.value)}
            />
            <div className="flex justify-end space-x-2">
              <button type="button" onClick={() => setIsAddingText(false)} className="text-xs text-gray-500 hover:text-gray-700">Annuler</button>
              <button type="submit" className="text-xs bg-[#EF3344] text-white px-3 py-1 rounded hover:bg-red-700">Sauvegarder</button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-2 gap-2 mt-4">
             <button 
                onClick={() => setIsAddingText(true)}
                className="flex flex-col items-center justify-center p-3 border border-dashed border-gray-300 rounded-lg hover:bg-gray-50 hover:border-red-300 transition-colors group"
             >
                <svg className="w-5 h-5 text-gray-400 group-hover:text-[#EF3344] mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                <span className="text-xs font-medium text-gray-600 group-hover:text-[#EF3344]">Ajouter Note</span>
             </button>
             
             <div className="relative">
               <div className="absolute inset-0 opacity-0 z-10">
                 <FileUpload onFileSelect={handleImageUpload} isProcessing={false} variant="compact" />
               </div>
               <button className="w-full h-full flex flex-col items-center justify-center p-3 border border-dashed border-gray-300 rounded-lg hover:bg-gray-50 hover:border-red-300 transition-colors group">
                  <svg className="w-5 h-5 text-gray-400 group-hover:text-[#EF3344] mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                  <span className="text-xs font-medium text-gray-600 group-hover:text-[#EF3344]">Ajouter Image</span>
               </button>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};