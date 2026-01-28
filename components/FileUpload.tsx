import React, { useCallback } from 'react';

interface UploadedFile {
  base64: string;
  file: File;
}

interface FileUploadProps {
  onFileSelect: (files: UploadedFile[]) => void;
  isProcessing: boolean;
  variant?: 'expanded' | 'compact';
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, isProcessing, variant = 'expanded' }) => {
  const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = event.target.files;
    if (fileList && fileList.length > 0) {
      
      const promises: Promise<UploadedFile>[] = Array.from(fileList).map((file: File) => {
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64String = reader.result as string;
            // Handle potential null result and ensure string type
            const base64Data = base64String ? base64String.split(',')[1] : '';
            resolve({ base64: base64Data, file });
          };
          reader.readAsDataURL(file);
        });
      });

      const results = await Promise.all(promises);
      onFileSelect(results);
      
      // Reset input value
      event.target.value = '';
    }
  }, [onFileSelect]);

  if (variant === 'compact') {
    return (
      <label className={`cursor-pointer inline-flex items-center justify-center px-4 py-2 border border-dashed border-gray-300 rounded-lg text-sm font-medium text-gray-600 bg-white hover:bg-gray-50 transition-colors ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}>
        <svg className="w-5 h-5 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
        </svg>
        Ajouter produit(s)
        <input 
          type="file" 
          className="hidden" 
          accept="image/*" 
          multiple
          onChange={handleFileChange} 
          disabled={isProcessing}
        />
      </label>
    );
  }

  return (
    <div className="w-full">
      <label 
        className={`flex flex-col items-center justify-center w-full h-64 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          <svg className="w-10 h-10 mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
          </svg>
          <p className="mb-2 text-sm text-gray-500"><span className="font-semibold">Cliquez pour uploader</span> une ou plusieurs photos</p>
          <p className="text-xs text-gray-500">PNG, JPG (MAX. 5MB)</p>
        </div>
        <input 
          type="file" 
          className="hidden" 
          accept="image/*" 
          multiple
          onChange={handleFileChange} 
          disabled={isProcessing}
        />
      </label>
    </div>
  );
};