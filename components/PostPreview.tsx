import React, { useState } from 'react';
import { Platform, SocialPost } from '../types';

interface PostPreviewProps {
  post: SocialPost;
  onPublish: (id: string) => void;
}

export const PostPreview: React.FC<PostPreviewProps> = ({ post, onPublish }) => {
  const [isPublishing, setIsPublishing] = useState(false);

  const handlePublish = () => {
    setIsPublishing(true);
    // Simulate API call
    setTimeout(() => {
      onPublish(post.id);
      setIsPublishing(false);
    }, 1500);
  };

  const getPlatformIcon = (p: Platform) => {
    switch (p) {
      case Platform.Instagram: return "text-pink-600";
      case Platform.Twitter: return "text-blue-400";
      case Platform.LinkedIn: return "text-blue-700";
      case Platform.Facebook: return "text-blue-600";
      default: return "text-gray-600";
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden max-w-sm mx-auto transition-all hover:shadow-xl">
      {/* Header */}
      <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
        <div className="flex items-center space-x-2">
          <div className={`w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center ${getPlatformIcon(post.platform)}`}>
             {/* Simple Icon placeholder */}
             <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>
          </div>
          <span className="font-semibold text-gray-700">{post.platform}</span>
        </div>
        <span className="text-xs text-gray-400">Aperçu</span>
      </div>

      {/* Image Area */}
      <div className="aspect-square w-full bg-gray-100 relative">
        <img src={`data:image/png;base64,${post.image}`} alt="Product" className="w-full h-full object-cover" />
      </div>

      {/* Content Area */}
      <div className="p-4">
        <p className="text-gray-800 text-sm whitespace-pre-wrap mb-4">
          {post.content}
        </p>
        <div className="flex flex-wrap gap-1 mb-4">
          {post.hashtags.map((tag, i) => (
            <span key={i} className="text-indigo-600 text-xs hover:underline">#{tag}</span>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="p-4 border-t border-gray-100 bg-gray-50">
        {post.status === 'published' ? (
           <button 
             disabled 
             className="w-full py-2 bg-green-100 text-green-700 rounded-lg font-medium flex items-center justify-center"
           >
             <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/></svg>
             Publié !
           </button>
        ) : (
          <button 
            onClick={handlePublish}
            disabled={isPublishing}
            className="w-full py-2 bg-black text-white rounded-lg font-medium hover:bg-gray-800 transition-colors flex items-center justify-center"
          >
            {isPublishing ? 'Publication...' : 'Publier Maintenant'}
          </button>
        )}
      </div>
    </div>
  );
};