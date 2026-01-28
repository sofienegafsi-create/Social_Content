import React, { useState, useEffect, useRef } from 'react';
import { analyzeProductImage, determineAgentAction, generateCreativeImage, generateCreativeVideo, generateSocialCaption } from './services/geminiService';
import { FileUpload } from './components/FileUpload';
import { ProductCard } from './components/ProductCard';
import { ProductThumbnails } from './components/ProductThumbnails';
import { ChatInterface } from './components/ChatInterface';
import { PostHistory } from './components/PostHistory';
import { KnowledgeBase } from './components/KnowledgeBase';
import { Sidebar } from './components/Sidebar';
import { ProductSession, ChatMessage, Platform, SocialPost, ProductImage, KnowledgeItem } from './types';
import { get, set } from 'idb-keyval';

const App: React.FC = () => {
  // State
  const [hasApiKey, setHasApiKey] = useState<boolean>(false);
  
  // Products State (Array)
  const [products, setProducts] = useState<ProductSession[]>([]);
  const [activeProductId, setActiveProductId] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // Knowledge Base State - Persisted in IndexedDB
  const [knowledgeItems, setKnowledgeItems] = useState<KnowledgeItem[]>([]);
  const [isKnowledgeLoaded, setIsKnowledgeLoaded] = useState(false);
  
  // Ref for hidden input to add more images to current product
  const addImageInputRef = useRef<HTMLInputElement>(null);
  
  // Computed active product
  const activeProduct = products.find(p => p.id === activeProductId);

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isAgentWorking, setIsAgentWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // History State
  const [postHistory, setPostHistory] = useState<SocialPost[]>([]);
  const [activeTab, setActiveTab] = useState<'studio' | 'knowledge' | 'history'>('studio');

  // Check API Key on Mount
  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setHasApiKey(hasKey);
      }
    };
    checkKey();
  }, []);

  // Load Knowledge Base from IndexedDB on mount
  useEffect(() => {
    const loadKnowledge = async () => {
      try {
        const val = await get('autoSocial_knowledge');
        if (val) {
          setKnowledgeItems(val);
        }
      } catch (e) {
        console.error("Failed to load knowledge base from IDB:", e);
      } finally {
        setIsKnowledgeLoaded(true);
      }
    };
    loadKnowledge();
  }, []);

  // Persist Knowledge Base to IndexedDB on change
  useEffect(() => {
    if (isKnowledgeLoaded) {
      set('autoSocial_knowledge', knowledgeItems).catch(e => 
        console.error("Failed to save knowledge base to IDB:", e)
      );
    }
  }, [knowledgeItems, isKnowledgeLoaded]);

  const handleKeySelection = async () => {
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
      setHasApiKey(true);
    }
  };

  // --- Knowledge Base Handlers ---
  const handleAddKnowledgeItem = (item: KnowledgeItem) => {
    setKnowledgeItems(prev => [...prev, item]);
  };

  const handleRemoveKnowledgeItem = (id: string) => {
    setKnowledgeItems(prev => prev.filter(item => item.id !== id));
  };

  // 1. Upload & Analyze (Appending to list)
  const handleFileSelect = async (files: { base64: string, file: File }[]) => {
    if (files.length === 0) return;

    try {
      setError(null);
      setIsAnalyzing(true);
      
      // Analyze only the first image to determine context
      const firstFile = files[0];
      const analysis = await analyzeProductImage(firstFile.base64);
      
      const newImages: ProductImage[] = [];
      
      // Process all uploaded files into ProductImage objects
      for (const f of files) {
          const previewUrl = await new Promise<string>((resolve) => {
            const r = new FileReader();
            r.onload = () => resolve(r.result as string);
            // Explicitly cast to Blob to resolve type issues in some environments
            r.readAsDataURL(f.file as any);
          });
          
          newImages.push({
             id: Math.random().toString(36).substr(2, 9),
             rawImage: f.base64,
             imagePreview: previewUrl
          });
      }

      const newProduct: ProductSession = {
        id: Date.now().toString(),
        analysis: analysis,
        images: newImages,
        selectedImageId: newImages[0].id,
        timestamp: Date.now()
      };

      setProducts(prev => [newProduct, ...prev]);
      setActiveProductId(newProduct.id);
      
      setMessages(prev => [...prev, {
        id: 'init-' + newProduct.id,
        role: 'model',
        text: `Nouveau produit ajouté : **${analysis.name}** avec ${newImages.length} photo(s). Je suis prêt !`
      }]);
      
      setActiveTab('studio');

    } catch (err) {
      setError("Erreur d'analyse. Réessayez.");
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Add images to EXISTING product
  const handleAddImagesToProduct = async (event: React.ChangeEvent<HTMLInputElement>) => {
      if (!activeProductId || !event.target.files?.length) return;
      
      setIsAnalyzing(true);
      const files = Array.from(event.target.files) as File[];
      const newImages: ProductImage[] = [];

      for (const file of files) {
          const reader = new FileReader();
          const previewUrl = await new Promise<string>((resolve) => {
             reader.onload = (e) => resolve(e.target?.result as string);
             reader.readAsDataURL(file);
          });
          const base64 = previewUrl.split(',')[1];
          
          newImages.push({
             id: Math.random().toString(36).substr(2, 9),
             rawImage: base64,
             imagePreview: previewUrl
          });
      }

      setProducts(prev => prev.map(p => {
          if (p.id === activeProductId) {
              return { ...p, images: [...p.images, ...newImages] };
          }
          return p;
      }));

      setIsAnalyzing(false);
      // Reset input
      event.target.value = '';
  };

  const handleProductSwitch = (id: string) => {
    setActiveProductId(id);
    const product = products.find(p => p.id === id);
    if (product) {
       setMessages(prev => [...prev, {
         id: 'switch-' + Date.now(),
         role: 'system',
         text: `Contexte changé vers : **${product.analysis.name}**`
       }]);
    }
  };

  const handleImageSelect = (imgId: string) => {
      if (!activeProductId) return;
      setProducts(prev => prev.map(p => 
          p.id === activeProductId ? { ...p, selectedImageId: imgId } : p
      ));
  };

  // 2. Chat Logic (Uses activeProduct)
  const handleSendMessage = async (text: string) => {
    if (!activeProduct) return;

    // Find active image data
    const activeImage = activeProduct.images.find(img => img.id === activeProduct.selectedImageId) || activeProduct.images[0];

    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setIsAgentWorking(true);

    try {
      const action = await determineAgentAction(
        messages.map(m => ({ role: m.role, text: m.text })),
        text,
        activeProduct.analysis,
        knowledgeItems // Pass knowledge here
      );

      const thinkingId = 'thinking-' + Date.now();
      setMessages(prev => [...prev, {
        id: thinkingId,
        role: 'model',
        text: `🤖 ${action.thinking}...`,
        isThinking: true
      }]);

      let resultMedia: { url: string, type: 'image' | 'video' } | undefined;
      let replyText = "";
      let uiState: any = undefined;

      if (action.type === 'generate_image') {
        // Collect Knowledge Base Images
        const knowledgeImages = knowledgeItems
            .filter(k => k.type === 'image')
            .map(k => k.content);

        // Pass activeImage AND knowledgeImages
        const base64Img = await generateCreativeImage(action.prompt, activeImage.rawImage, knowledgeImages);
        resultMedia = { url: base64Img, type: 'image' };
        
        replyText = knowledgeImages.length > 0
            ? `Voici une image générée : "${action.prompt}" (en utilisant vos ${knowledgeImages.length} images de référence).`
            : `Voici une image générée : "${action.prompt}".`;
            
        uiState = 'display_image';
      } 
      else if (action.type === 'generate_video') {
        if (!hasApiKey) {
           replyText = "Pour générer une vidéo (Veo), vous devez sélectionner une clé API payante via le bouton en haut.";
        } else {
           const videoUrl = await generateCreativeVideo(action.prompt, activeImage.rawImage);
           resultMedia = { url: videoUrl, type: 'video' };
           replyText = `Voici votre vidéo générée (720p) : "${action.prompt}"`;
        }
      } 
      else {
        replyText = action.prompt;
      }

      setMessages(prev => prev.map(m => {
        if (m.id === thinkingId) {
          return {
            id: thinkingId,
            role: 'model',
            text: replyText,
            media: resultMedia ? { type: resultMedia.type, url: resultMedia.url, mimeType: resultMedia.type === 'image' ? 'image/png' : 'video/mp4' } : undefined,
            isThinking: false,
            uiState: uiState
          };
        }
        return m;
      }));

    } catch (err: any) {
      console.error(err);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: `Désolé, une erreur est survenue : ${err.message || "Erreur inconnue"}.`
      }]);
    } finally {
      setIsAgentWorking(false);
    }
  };

  // 3. Workflow Action Handler
  const handleAction = async (msgId: string, type: string, payload?: any) => {
     if (!activeProduct) return;

     const updateMessage = (updates: Partial<ChatMessage>) => {
       setMessages(prev => prev.map(m => m.id === msgId ? { ...m, ...updates } : m));
     };

     if (type === 'validate_media') {
       updateMessage({ uiState: 'select_platform' });
     }
     else if (type === 'select_platform') {
       updateMessage({ 
         selectedPlatform: payload as Platform,
         uiState: 'connect_account' 
       });
     }
     else if (type === 'connect_account') {
       setIsAgentWorking(true);
       setTimeout(() => {
         setIsAgentWorking(false);
         const platform = messages.find(m => m.id === msgId)?.selectedPlatform || "Network";
         const mockAccount = `@My${platform}Account`;
         updateMessage({
           connectedAccount: mockAccount,
           uiState: 'ready_to_generate'
         });
       }, 1500);
     }
     else if (type === 'generate_draft') {
        const msg = messages.find(m => m.id === msgId);
        if (!msg || !msg.media || msg.media.type !== 'image' || !msg.selectedPlatform) return;

        setIsAgentWorking(true);
        updateMessage({ isThinking: true });

        try {
           const caption = await generateSocialCaption(
             msg.media.url, 
             activeProduct.analysis, 
             msg.selectedPlatform,
             knowledgeItems // Pass knowledge here
           );
           
           updateMessage({
              text: caption,
              isThinking: false,
              uiState: 'review_draft'
           });

           const newPost: SocialPost = {
              id: msgId,
              platform: msg.selectedPlatform,
              content: caption,
              image: msg.media.url,
              hashtags: [], 
              status: 'draft',
              timestamp: Date.now()
           };
           setPostHistory(prev => [newPost, ...prev]);

        } catch (e) {
           setError("Impossible de rédiger le post.");
           updateMessage({ isThinking: false });
        } finally {
           setIsAgentWorking(false);
        }
     }
     else if (type === 'publish') {
        setIsAgentWorking(true);
        setTimeout(() => {
          setIsAgentWorking(false);
          updateMessage({ uiState: 'published' });
          setPostHistory(prev => prev.map(post => 
             post.id === msgId ? { ...post, status: 'published' } : post
          ));
        }, 1500);
     }
  };

  const handleReset = () => {
     setProducts([]);
     setActiveProductId(null);
     setMessages([]);
  };

  return (
    <div className="flex h-screen bg-[#f3f4f6] font-sans overflow-hidden">
      {/* Hidden input for adding more images */}
      <input 
          type="file" 
          ref={addImageInputRef} 
          onChange={handleAddImagesToProduct} 
          multiple 
          accept="image/*" 
          className="hidden" 
      />

      {/* Sidebar */}
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Minimal Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 flex-shrink-0 z-10">
          <div>
            <h2 className="text-lg font-bold text-gray-800">
               {activeTab === 'studio' ? 'Studio de Création' : activeTab === 'knowledge' ? 'Base de Connaissances' : 'Historique'}
            </h2>
            {activeProduct && activeTab === 'studio' && (
              <p className="text-xs text-gray-500">Produit actif : {activeProduct.analysis.name}</p>
            )}
          </div>
          
          <div className="flex items-center gap-3">
             {error && <span className="text-xs text-red-500 font-medium">{error}</span>}
             
             {!hasApiKey && (
               <button 
                 onClick={handleKeySelection}
                 className="text-xs bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 px-3 py-2 rounded-lg transition-colors flex items-center"
               >
                 <svg className="w-3 h-3 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 19l-1 1-1 1-2-2m-2-2l-2.929-2.929c-.402-.402-.618-.876-.618-1.343a4 4 0 014-4c.467 0 .94.216 1.343.618L7.757 11a6 6 0 015.743-7.757 6 6 0 012 2z"/></svg>
                 Clé API (Veo)
               </button>
             )}
             
             {products.length > 0 && (
               <button onClick={handleReset} className="text-xs text-gray-500 hover:text-red-600 px-2 py-1 transition-colors">
                 Réinitialiser
               </button>
             )}
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 overflow-hidden relative">
          
          {/* TAB: STUDIO */}
          {activeTab === 'studio' && (
            <div className="h-full flex flex-col lg:flex-row">
               
               {products.length === 0 ? (
                  // Empty State
                  <div className="flex-1 flex items-center justify-center p-8">
                     <div className="bg-white p-10 rounded-2xl shadow-sm border border-gray-200 text-center max-w-lg w-full">
                        <div className="w-16 h-16 bg-red-50 text-[#EF3344] rounded-2xl flex items-center justify-center mx-auto mb-6">
                           <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/></svg>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-3">Démarrez votre projet</h2>
                        <p className="text-gray-500 mb-8">Importez les photos de vos glaces pour commencer à générer du contenu.</p>
                        <FileUpload onFileSelect={handleFileSelect} isProcessing={isAnalyzing} variant="expanded" />
                        {isAnalyzing && <p className="mt-4 text-[#EF3344] animate-pulse text-sm font-medium">Analyse en cours...</p>}
                        
                         <div className="mt-8 pt-6 border-t border-gray-100">
                             <p className="text-xs text-gray-400">Ou configurez votre marque d'abord</p>
                             <button onClick={() => setActiveTab('knowledge')} className="text-sm text-[#EF3344] font-medium hover:underline mt-2">
                                 Aller aux Connaissances
                             </button>
                         </div>
                     </div>
                  </div>
               ) : (
                  <>
                    {/* LEFT PANEL: Context & Assets */}
                    <div className="w-full lg:w-[400px] xl:w-[450px] flex-shrink-0 bg-white border-r border-gray-200 overflow-y-auto p-5 space-y-6">
                       
                       {/* Upload More Area */}
                       <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 border-dashed">
                          <div className="flex justify-between items-center mb-3">
                             <span className="text-xs font-bold text-gray-500 uppercase">Ajouter un produit</span>
                          </div>
                          <FileUpload onFileSelect={handleFileSelect} isProcessing={isAnalyzing} variant="compact" />
                       </div>

                       {/* Product List */}
                       <div>
                          <ProductThumbnails 
                             products={products} 
                             activeId={activeProductId} 
                             onSelect={handleProductSwitch} 
                          />
                       </div>

                       {/* Active Product Details */}
                       {activeProduct && (
                          <ProductCard 
                             analysis={activeProduct.analysis} 
                             images={activeProduct.images} 
                             selectedImageId={activeProduct.selectedImageId}
                             onSelectImage={handleImageSelect}
                             onAddImage={() => addImageInputRef.current?.click()}
                          />
                       )}
                    </div>

                    {/* RIGHT PANEL: Interaction */}
                    <div className="flex-1 bg-[#f3f4f6] relative flex flex-col h-full overflow-hidden">
                       <div className="flex-1 p-4 lg:p-6 overflow-hidden">
                          {activeProduct ? (
                             <ChatInterface 
                               messages={messages} 
                               onSendMessage={handleSendMessage} 
                               onAction={handleAction}
                               isProcessing={isAgentWorking} 
                             />
                          ) : (
                             <div className="h-full flex items-center justify-center text-gray-400">
                                <p>Sélectionnez un produit pour commencer.</p>
                             </div>
                          )}
                       </div>
                    </div>
                  </>
               )}
            </div>
          )}

          {/* TAB: KNOWLEDGE */}
          {activeTab === 'knowledge' && (
             <div className="h-full overflow-y-auto p-6 lg:p-10">
                <div className="max-w-4xl mx-auto h-full">
                    <KnowledgeBase 
                      items={knowledgeItems} 
                      onAddItem={handleAddKnowledgeItem} 
                      onRemoveItem={handleRemoveKnowledgeItem} 
                   />
                </div>
             </div>
          )}

          {/* TAB: HISTORY */}
          {activeTab === 'history' && (
             <div className="h-full overflow-y-auto p-6 lg:p-10">
                <div className="max-w-4xl mx-auto">
                   <PostHistory posts={postHistory} />
                </div>
             </div>
          )}

        </main>
      </div>
    </div>
  );
};

export default App;