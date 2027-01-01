import { ReleaseProvider } from './context/ReleaseContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { HardwareSection } from './components/HardwareSection';
import { QuickStartSection } from './components/QuickStartSection';
import { SpecsSection } from './components/SpecsSection';
import { Footer } from './components/Footer';

export function App() {
  return (
    <ReleaseProvider>
      <div className="min-h-screen bg-obsidian-950 text-epaper-50">
        <Navbar />
        <main>
          <HeroSection />
          <HardwareSection />
          <QuickStartSection />
          <SpecsSection />
        </main>
        <Footer />
      </div>
    </ReleaseProvider>
  );
}

export default App;
