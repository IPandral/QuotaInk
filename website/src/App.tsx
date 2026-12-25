import { ReleaseProvider } from './context/ReleaseContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CapabilitiesBento } from './components/CapabilitiesBento';
import { SimulatorSection } from './components/SimulatorSection';
import { ArchitectureSection } from './components/ArchitectureSection';
import { MetricsSection } from './components/MetricsSection';
import { QuickStartSection } from './components/QuickStartSection';
import { ReferenceSection } from './components/ReferenceSection';
import { Footer } from './components/Footer';

export default function App() {
  return (
    <ReleaseProvider>
      <div className="min-h-screen bg-obsidian-950 text-epaper-50">
        <Navbar />
        <main>
          <HeroSection />
          <CapabilitiesBento />
          <SimulatorSection />
          <ArchitectureSection />
          <MetricsSection />
          <QuickStartSection />
          <ReferenceSection />
        </main>
        <Footer />
      </div>
    </ReleaseProvider>
  );
}
