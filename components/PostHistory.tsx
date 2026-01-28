import React from 'react';
import { SocialPost, Platform } from '../types';

interface PostHistoryProps {
  posts: SocialPost[];
}

export const PostHistory: React.FC<PostHistoryProps> = ({ posts }) => {
  const getPlatformIcon = (p: Platform) => {
    switch (p) {
      case Platform.Instagram: return <span className="text-pink-600 font-bold">IG</span>;
      case Platform.Facebook: return <span className="text-blue-600 font-bold">FB</span>;
      case Platform.TikTok: return <span className="text-black font-bold">TT</span>;
      case Platform.LinkedIn: return <span className="text-blue-700 font-bold">LI</span>;
      case Platform.Twitter: return <span className="text-sky-500 font-bold">X</span>;
      default: return <span>?</span>;
    }
  };

  const formatDate = (timestamp: number) => {
    return new Intl.DateTimeFormat('fr-FR', {
      day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
    }).format(new Date(timestamp));
  };

  if (posts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-400 bg-white rounded-xl border border-dashed border-gray-200 p-6">
        <svg className="w-12 h-12 mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p className="text-sm font-medium">Aucun historique</p>
        <p className="text-xs">Générez des posts pour les voir ici.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
        <h3 className="font-semibold text-gray-900">Activité Récente</h3>
        <span className="text-xs bg-gray-200 px-2 py-1 rounded-full text-gray-600">{posts.length}</span>
      </div>
      <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
        {posts.map((post) => (
          <div key={post.id} className="p-4 hover:bg-gray-50 transition-colors">
            <div className="flex gap-4">
              {/* Image Thumbnail */}
              <div className="w-16 h-16 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                <img src={`data:image/png;base64,${post.image}`} alt="Post" className="w-full h-full object-cover" />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center space-x-2">
                    <div className="text-xs bg-gray-100 px-1.5 py-0.5 rounded border border-gray-200">
                      {getPlatformIcon(post.platform)}
                    </div>
                    <span className="text-xs text-gray-500">{formatDate(post.timestamp)}</span>
                  </div>
                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                    post.status === 'published' 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {post.status === 'published' ? 'Publié' : 'Brouillon'}
                  </span>
                </div>
                
                <p className="text-sm text-gray-800 line-clamp-2 mb-1 font-medium">
                  {post.content}
                </p>
                
                <div className="flex flex-wrap gap-1">
                  {post.hashtags.slice(0, 2).map((tag, i) => (
                    <span key={i} className="text-[10px] text-[#EF3344]">#{tag}</span>
                  ))}
                  {post.hashtags.length > 2 && (
                    <span className="text-[10px] text-gray-400">+{post.hashtags.length - 2}</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};