import { GigsGrid } from './components/gigs/GigsGrid';
import { ResultsMetaBar } from './components/gigs/ResultsMetaBar';
import { GuideSection } from './components/guide/GuideSection';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { HeroSection } from './components/layout/HeroSection';
import { AboutModal } from './components/overlays/AboutModal';
import { ContactModal } from './components/overlays/ContactModal';
import { GigDetailModal } from './components/overlays/GigDetailModal';
import { NavDrawer } from './components/overlays/NavDrawer';
import { SavedGigsDrawer } from './components/overlays/SavedGigsDrawer';
import { FilterPanel } from './components/search/FilterPanel';
import { GigsFilterProvider } from './context/GigsFilterContext';
import { I18nProvider } from './context/I18nContext';
import { OverlayProvider } from './context/OverlayContext';
import { SavedGigsProvider } from './context/SavedGigsContext';
import { ThemeProvider } from './context/ThemeContext';

function AppShell() {
  return (
    <div id="top">
      <Header />
      <HeroSection />
      <FilterPanel />

      <main className="container main-content" id="mainSection">
        <ResultsMetaBar />
        <GigsGrid />
      </main>

      <GuideSection />
      <Footer />

      {/* Overlays */}
      <NavDrawer />
      <SavedGigsDrawer />
      <GigDetailModal />
      <AboutModal />
      <ContactModal />
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <SavedGigsProvider>
          <GigsFilterProvider>
            <OverlayProvider>
              <AppShell />
            </OverlayProvider>
          </GigsFilterProvider>
        </SavedGigsProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}

export default App;
