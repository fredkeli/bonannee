import React from 'react';
import { MuseumProvider } from './context/MuseumContext';
import { MuseumCanvas } from './components/scene/MuseumCanvas';
import { WelcomeScreen } from './components/ui/WelcomeScreen';
import { MuseumHUD } from './components/ui/MuseumHUD';
import { MobileControls } from './components/ui/MobileControls';
import { InteractiveModals } from './components/ui/InteractiveModals';
import { CustomizerModal } from './components/ui/CustomizerModal';
import { AdminModal } from './components/ui/AdminModal';

export function App() {
  return (
    <MuseumProvider>
      <main className="relative w-screen h-screen overflow-hidden bg-[#F6F1E7]">
        <MuseumCanvas />
        <WelcomeScreen />
        <MuseumHUD />
        <MobileControls />
        <InteractiveModals />
        <CustomizerModal />
        <AdminModal />
      </main>
    </MuseumProvider>
  );
}

export default App;
