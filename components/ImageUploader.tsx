
import React, { useState, useCallback } from 'react';
import { ImageMeta } from '../types';
import { sendEvent } from '../lib/analytics';

interface ImageUploaderProps {
  image: ImageMeta | null;
  setImage: (image: ImageMeta | null, file: File | null) => void;
  isCompact?: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ image, setImage, isCompact = false }) => {
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback((file: File | null) => {
    if (!file) return;

    // Validation
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError('Formato no admitido. Sube JPG, PNG o WebP.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) { // 8MB
      setError('El archivo es muy grande. El límite es de 8 MB.');
      return;
    }

    setError(null);
    const reader = new FileReader();
    reader.onloadend = () => {
        const newImage: ImageMeta = {
            name: file.name,
            size: file.size,
            type: file.type,
            previewUrl: reader.result as string
        };
        setImage(newImage, file);
        sendEvent('image_upload', { type: file.type, size: file.size });
    };
    reader.readAsDataURL(file);
  }, [setImage]);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFile(e.target.files?.[0] || null);
    e.target.value = ''; // Reset input
  };
  
  const onDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFile(e.dataTransfer.files?.[0] || null);
  };

  const removeImage = () => {
    setImage(null, null);
    setError(null);
  };

  if (image) {
    return (
      <div className={`relative ${isCompact ? 'w-full' : 'w-full md:w-48'} flex-shrink-0`}>
        <img src={image.previewUrl} alt="Vista previa" className="w-full h-28 object-cover rounded-lg border-2 border-slate-200" />
        <button onClick={removeImage} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full h-7 w-7 flex items-center justify-center shadow-lg hover:bg-red-600 transition">&times;</button>
        <p className="text-xs text-slate-500 mt-1 truncate" title={image.name}>{image.name}</p>
      </div>
    );
  }

  return (
    <div className={`${isCompact ? 'w-full h-full' : 'w-full md:w-48 h-28'} flex-shrink-0`}>
      <label
        htmlFor="file-upload"
        onDragEnter={onDragEnter} onDragLeave={onDragLeave} onDragOver={onDragOver} onDrop={onDrop}
        className={`cursor-pointer block w-full h-full border-2 border-dashed rounded-lg flex flex-col items-center justify-center text-center transition-colors ${
          isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-slate-300 hover:border-indigo-400'
        }`}
      >
        <div className="text-slate-500 pointer-events-none">
          <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          <p className={`mt-1 font-semibold ${isCompact ? 'text-sm' : 'text-base'}`}>Subir imagen</p>
          {!isCompact && <p className="text-xs mt-1">o arrastrar aquí</p>}
        </div>
      </label>
      <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={onFileChange} accept="image/png, image/jpeg, image/webp" />
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
};
