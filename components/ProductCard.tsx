import React from 'react';
import { ProductAnalysis, ProductImage } from '../types';

interface ProductCardProps {
  analysis: ProductAnalysis;
  images: ProductImage[];
  selectedImageId: string;
  onSelectImage: (id: string) => void;
  onAddImage: () => void; // Callback to trigger adding more images
}

export const ProductCard: React.FC<ProductCardProps> = ({ 
  analysis, 
  images, 
  selectedImageId, 
  onSelectImage,
  onAddImage
}) => {
  const activeImage = images.find(img => img.id === selectedImageId) || images[0];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
      {/* Main Image Area */}
      <div className="relative w-full h-64 bg-gray-100 group">
        <img 
          src={activeImage.imagePreview} 
          alt={analysis.name} 
          className="w-full h-full object-contain mix-blend-multiply"
        />
        <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded-full backdrop-blur-sm">
          {images.findIndex(img => img.id === activeImage.id) + 1} / {images.length}
        </div>
      </div>

      {/* Thumbnails Gallery */}
      {images.length > 0 && (
        <div className="flex overflow-x-auto p-2 space-x-2 border-b border-gray-100 bg-gray-50 scrollbar-hide">
          {images.map((img) => (
            <button
              key={img.id}
              onClick={() => onSelectImage(img.id)}
              className={`flex-shrink-0 w-12 h-12 rounded-md overflow-hidden border-2 transition-all ${
                selectedImageId === img.id 
                  ? 'border-[#EF3344] ring-2 ring-red-100' 
                  : 'border-transparent hover:border-gray-300 opacity-70 hover:opacity-100'
              }`}
            >
              <img src={img.imagePreview} alt="Thumbnail" className="w-full h-full object-cover" />
            </button>
          ))}
          {/* Add more button */}
          <button 
             onClick={onAddImage}
             className="flex-shrink-0 w-12 h-12 rounded-md border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 hover:text-[#EF3344] hover:border-red-300 bg-white transition-colors"
             title="Ajouter une autre vue"
          >
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg>
          </button>
        </div>
      )}

      {/* Info Area */}
      <div className="p-6">
        <div className="flex justify-between items-start mb-2">
          <div>
            <span className="inline-block px-2 py-1 text-xs font-semibold text-[#EF3344] bg-red-50 rounded-full mb-2">
              {analysis.category}
            </span>
            <h3 className="text-xl font-bold text-gray-900">{analysis.name}</h3>
          </div>
          <div className="text-right">
             <span className="text-sm text-gray-500">Vibe: {analysis.vibe}</span>
          </div>
        </div>
        
        <p className="text-gray-600 mb-4 text-sm leading-relaxed">
          {analysis.description}
        </p>

        <div className="flex flex-wrap gap-2">
          {analysis.keywords.map((kw, idx) => (
            <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md border border-gray-200">
              #{kw}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};