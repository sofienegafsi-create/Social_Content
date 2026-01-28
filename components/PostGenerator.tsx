import React from 'react';
import { Platform, Tone } from '../types';

interface PostGeneratorProps {
  selectedPlatform: Platform;
  selectedTone: Tone;
  setPlatform: (p: Platform) => void;
  setTone: (t: Tone) => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

export const PostGenerator: React.FC<PostGeneratorProps> = ({
  selectedPlatform,
  selectedTone,
  setPlatform,
  setTone,
  onGenerate,
  isGenerating
}) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Configurer la Génération</h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Plateforme</label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Object.values(Platform).map((p) => (
            <button
              key={p}
              onClick={() => setPlatform(p)}
              className={`py-2 px-4 text-sm rounded-lg border transition-all ${
                selectedPlatform === p
                  ? 'bg-indigo-600 text-white border-indigo-600 ring-2 ring-indigo-200'
                  : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Ton de voix</label>
        <div className="flex flex-wrap gap-2">
          {Object.values(Tone).map((t) => (
            <button
              key={t}
              onClick={() => setTone(t)}
              className={`px-4 py-2 text-sm rounded-full border transition-all ${
                selectedTone === t
                  ? 'bg-purple-100 text-purple-700 border-purple-300 font-medium'
                  : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={onGenerate}
        disabled={isGenerating}
        className={`w-full py-3 px-4 rounded-lg text-white font-medium flex items-center justify-center transition-all ${
          isGenerating 
            ? 'bg-gray-400 cursor-not-allowed' 
            : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:shadow-lg transform hover:-translate-y-0.5'
        }`}
      >
        {isGenerating ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Rédaction en cours...
          </>
        ) : (
          <>
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
            Générer le Post
          </>
        )}
      </button>
    </div>
  );
};