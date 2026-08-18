import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './components/ui/Toast';
import { WarehouseProvider } from './context/WarehouseContext';
import { AppModals } from './components/modals/AppModals';
import { MainLayout } from './layouts/MainLayout';
import { Dashboard } from './pages/Dashboard';
import { Orders } from './pages/Orders';
import { OrderDetails } from './pages/OrderDetails';
import { Inventory } from './pages/Inventory';
import { Allocation } from './pages/Allocation';
import { Picking } from './pages/Picking';
import { Exceptions } from './pages/Exceptions';
import { Analytics } from './pages/Analytics';
import { Copilot } from './pages/Copilot';
import { WarRoom } from './pages/WarRoom';
import { Settings } from './pages/Settings';

export function App() {
  return (
    <ToastProvider>
      <WarehouseProvider>
        <BrowserRouter>
          <AppModals />
          <Routes>
            <Route path="/" element={<MainLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="war-room" element={<WarRoom />} />
              <Route path="orders" element={<Orders />} />
              <Route path="orders/:id" element={<OrderDetails />} />
              <Route path="inventory" element={<Inventory />} />
              <Route path="allocation" element={<Allocation />} />
              <Route path="picking" element={<Picking />} />
              <Route path="exceptions" element={<Exceptions />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="copilot" element={<Copilot />} />
              <Route path="settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </WarehouseProvider>
    </ToastProvider>
  );
}

export default App;


