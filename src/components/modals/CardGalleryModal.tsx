'use client';

import React from 'react';
import { click } from '../utils/assetPaths';
import useImageLoader from '../hooks/useImageLoader';

interface CardGalleryModalProps {
  showCardGallery: boolean;
  setShowCardGallery: (v: boolean) => void;
  cardImages: string[];
  playAudio: (src: string) => void;
}

const CardGalleryModal: React.FC<CardGalleryModalProps> = ({
  showCardGallery,
  setShowCardGallery,
  cardImages,
  playAudio,
}) => {
  const { isLoading } = useImageLoader(cardImages, 1000);

  if (!showCardGallery) return null;

  const handleClose = () => {
    playAudio(click);
    setShowCardGallery(false);
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div className="bg-amber-50 text-gray-800 rounded-lg shadow-xl max-w-3xl w-full mx-4 max-h-[85vh] overflow-y-auto relative">
          <div className="p-4 text-center">
            <h4 className="font-bold text-xl font-serif">Card Gallery</h4>
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 cursor-pointer"
            >
              ✕
            </button>
          </div>
          <div className="px-6 pb-6">
            {isLoading ? (
              <div className="flex justify-center items-center py-12">
                <div className="w-8 h-8 border-4 border-amber-300 border-t-amber-600 rounded-full animate-spin" />
              </div>
            ) : (
              <div className="grid grid-cols-5 gap-3">
                {cardImages.map((src, idx) => (
                  <img
                    key={idx}
                    src={src}
                    alt={`Card ${idx}`}
                    className="w-full rounded"
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="fixed inset-0 z-40 bg-black/50" />
    </>
  );
};

export default CardGalleryModal;
