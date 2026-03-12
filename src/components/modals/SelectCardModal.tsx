'use client';

import React from 'react';
import { cardFront } from '../utils/assetPaths';

interface SelectCardModalProps {
  cardIdList: string[];
  handleSelectCard: (cardId: string) => void;
  showSelectCardModal: boolean;
}

const SelectCardModal: React.FC<SelectCardModalProps> = ({
  cardIdList,
  handleSelectCard,
  showSelectCardModal,
}) => {
  if (!showSelectCardModal) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div className="bg-amber-50 text-gray-800 rounded-lg shadow-xl max-w-lg w-full mx-4 max-h-[80vh] overflow-y-auto">
          <div className="p-4 text-center">
            <h4 className="font-bold text-xl font-serif">Pick a Card</h4>
          </div>
          <div className="px-6 pb-6">
            <div className="flex justify-center gap-4">
              {cardIdList.map((cardId) => (
                <button
                  key={cardId}
                  onClick={() => handleSelectCard(cardId)}
                  className="cursor-pointer hover:scale-105 transition-transform"
                >
                  <img
                    src={cardFront(cardId)}
                    alt={`Card ${cardId}`}
                    className="h-52 rounded"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="fixed inset-0 z-40 bg-black/50" />
    </>
  );
};

export default SelectCardModal;
