import React from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AppHeader, MobileBottomNav } from './components/AppHeader/AppHeader';
import { OfflineIndicator } from './components/PWA/OfflineIndicator';
import { HomePage } from './pages/Home/HomePage';
import { GalleryPage } from './pages/Gallery/GalleryPage';
import { EditorPage } from './pages/Editor/EditorPage';
import { MyArtworkPage } from './pages/MyArtwork/MyArtworkPage';
import { ParentsPage } from './pages/Parents/ParentsPage';

const MainShell: React.FC = () => (
  <div className="min-h-dvh flex flex-col bg-[#FAFBFD] text-slate-800">
    <AppHeader />
    <div className="flex-1">
      <Outlet />
    </div>
    <MobileBottomNav />
    <OfflineIndicator />
  </div>
);

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainShell />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/gallery/:category" element={<GalleryPage />} />
        <Route path="/artwork" element={<MyArtworkPage />} />
        <Route path="/parents" element={<ParentsPage />} />
      </Route>
      <Route
        path="/color/:illustrationId"
        element={
          <>
            <EditorPage mode="new" />
            <OfflineIndicator />
          </>
        }
      />
      <Route
        path="/artwork/:artworkId"
        element={
          <>
            <EditorPage mode="artwork" />
            <OfflineIndicator />
          </>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
