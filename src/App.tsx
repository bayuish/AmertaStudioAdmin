import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AdminPage } from './pages/AdminPage';
import { GlobalModal } from './components/common/GlobalModal';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <GlobalModal />

      <Routes>
        <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/admin/:page" element={<AdminPage />} />
        <Route path="/admin/:page/:subpage" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
