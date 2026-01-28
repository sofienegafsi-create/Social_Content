import React from 'react';

interface SidebarProps {
  activeTab: 'studio' | 'knowledge' | 'history';
  onTabChange: (tab: 'studio' | 'knowledge' | 'history') => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange }) => {
  const menuItems = [
    { id: 'studio', label: 'Studio', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
    )},
    { id: 'knowledge', label: 'Connaissances', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
    )},
    { id: 'history', label: 'Historique', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
    )}
  ];

  return (
    <aside className="w-20 lg:w-64 bg-white border-r border-gray-200 flex flex-col flex-shrink-0 transition-all duration-300">
      {/* Brand Header */}
      <div className="h-40 flex items-center justify-center border-b border-gray-100 p-2">
         <img 
           src="https://i.postimg.cc/J7QW8hMK/Eskimo.png" 
           alt="Glaces Eskimo" 
           className="w-full h-full object-contain"
         />
      </div>

      <nav className="flex-1 py-6 space-y-2 px-3">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id as any)}
            className={`w-full flex items-center p-3 rounded-xl transition-colors group ${
              activeTab === item.id
                ? 'bg-red-50 text-[#EF3344] shadow-sm ring-1 ring-red-100'
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <div className={`flex-shrink-0 ${activeTab === item.id ? 'text-[#EF3344]' : 'text-gray-400 group-hover:text-gray-600'}`}>
              {item.icon}
            </div>
            <span className={`ml-3 text-sm font-medium hidden lg:block ${activeTab === item.id ? 'font-semibold' : ''}`}>
              {item.label}
            </span>
            {activeTab === item.id && (
              <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#EF3344] hidden lg:block" />
            )}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center justify-center lg:justify-start p-2 rounded-xl bg-gray-50 border border-gray-100">
           <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#EF3344] to-red-600 flex items-center justify-center text-white text-xs font-bold shadow-sm">
             IA
           </div>
           <div className="ml-3 hidden lg:block">
             <p className="text-xs font-bold text-gray-900">Agent Eskimo</p>
             <p className="text-[10px] text-gray-500">Gemini 2.5 Powered</p>
           </div>
        </div>
      </div>
    </aside>
  );
};