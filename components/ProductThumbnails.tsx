import React from 'react';
import { ProductSession } from '../types';

interface ProductThumbnailsProps {
  products: ProductSession[];
  activeId: string | null;
  onSelect: (id: string) => void;
}

export const ProductThumbnails: React.FC<ProductThumbnailsProps> = ({ products, activeId, onSelect }) => {
  if (products.length === 0) return null;

  return (
    <div className="mt-4">
      <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Vos Produits</h4>
      <div className="flex flex-wrap gap-3">
        {products.map((product) => (
          <button
            key={product.id}
            onClick={() => onSelect(product.id)}
            className={`relative group w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
              activeId === product.id 
                ? 'border-[#EF3344] shadow-md scale-105' 
                : 'border-transparent hover:border-gray-300 opacity-70 hover:opacity-100'
            }`}
          >
            {/* Display the first available image */}
            {product.images.length > 0 && (
              <img 
                src={product.images[0].imagePreview} 
                alt={product.analysis.name} 
                className="w-full h-full object-cover"
              />
            )}
            
            {activeId === product.id && (
              <div className="absolute inset-0 bg-[#EF3344] bg-opacity-10" />
            )}
            
            {/* Badge for multiple images */}
            {product.images.length > 1 && (
              <div className="absolute bottom-0 right-0 bg-black bg-opacity-60 text-white text-[9px] px-1 rounded-tl-sm">
                +{product.images.length - 1}
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};