import React from 'react';
import { useWarehouse } from '../../context/WarehouseContext';
import { CreateOrderModal } from '../orders/CreateOrderModal';
import { AIRecommendationsModal } from '../dashboard/AIRecommendationsModal';

export const AppModals: React.FC = () => {
  const { isAIRecModalOpen, closeAIRecModal } = useWarehouse();

  return (
    <>
      <CreateOrderModal />
      <AIRecommendationsModal
        isOpen={isAIRecModalOpen}
        onClose={closeAIRecModal}
      />
    </>
  );
};
