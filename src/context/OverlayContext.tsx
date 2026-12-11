import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type ActiveView = 'home' | 'guide';

export type ActiveModal =
  | { type: 'detail'; gigId: string }
  | { type: 'about' }
  | { type: 'contact' }
  | null;

interface OverlayContextValue {
  activeView: ActiveView;
  activeModal: ActiveModal;
  isSavedDrawerOpen: boolean;
  isNavDrawerOpen: boolean;
  openHome: () => void;
  openGuide: () => void;
  openGigDetail: (gigId: string) => void;
  openAbout: () => void;
  openContact: () => void;
  closeModal: () => void;
  openSavedDrawer: () => void;
  closeSavedDrawer: () => void;
  openNavDrawer: () => void;
  closeNavDrawer: () => void;
}

const OverlayContext = createContext<OverlayContextValue | null>(null);

export function OverlayProvider({ children }: { children: ReactNode }) {
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [isSavedDrawerOpen, setIsSavedDrawerOpen] = useState(false);
  const [isNavDrawerOpen, setIsNavDrawerOpen] = useState(false);

  const openHome = useCallback(() => {
    setIsNavDrawerOpen(false);
    setActiveModal(null);
    setActiveView('home');
  }, []);

  const openGuide = useCallback(() => {
    setIsNavDrawerOpen(false);
    setIsSavedDrawerOpen(false);
    setActiveModal(null);
    setActiveView('guide');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openGigDetail = useCallback((gigId: string) => {
    setActiveModal({ type: 'detail', gigId });
  }, []);

  const openAbout = useCallback(() => {
    setIsNavDrawerOpen(false);
    setActiveModal({ type: 'about' });
  }, []);

  const openContact = useCallback(() => {
    setIsNavDrawerOpen(false);
    setActiveModal({ type: 'contact' });
  }, []);

  const closeModal = useCallback(() => {
    setActiveModal(null);
  }, []);

  const openSavedDrawer = useCallback(() => {
    setIsNavDrawerOpen(false);
    setIsSavedDrawerOpen(true);
  }, []);

  const closeSavedDrawer = useCallback(() => {
    setIsSavedDrawerOpen(false);
  }, []);

  const openNavDrawer = useCallback(() => {
    setIsSavedDrawerOpen(false);
    setIsNavDrawerOpen(true);
  }, []);

  const closeNavDrawer = useCallback(() => {
    setIsNavDrawerOpen(false);
  }, []);

  const hasOpenOverlay =
    activeModal !== null || isSavedDrawerOpen || isNavDrawerOpen;

  useEffect(() => {
    if (!hasOpenOverlay) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (activeModal) {
        setActiveModal(null);
      } else if (isSavedDrawerOpen) {
        setIsSavedDrawerOpen(false);
      } else if (isNavDrawerOpen) {
        setIsNavDrawerOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [hasOpenOverlay, activeModal, isSavedDrawerOpen, isNavDrawerOpen]);

  const value = useMemo<OverlayContextValue>(
    () => ({
      activeView,
      activeModal,
      isSavedDrawerOpen,
      isNavDrawerOpen,
      openHome,
      openGuide,
      openGigDetail,
      openAbout,
      openContact,
      closeModal,
      openSavedDrawer,
      closeSavedDrawer,
      openNavDrawer,
      closeNavDrawer,
    }),
    [
      activeView,
      activeModal,
      isSavedDrawerOpen,
      isNavDrawerOpen,
      openHome,
      openGuide,
      openGigDetail,
      openAbout,
      openContact,
      closeModal,
      openSavedDrawer,
      closeSavedDrawer,
      openNavDrawer,
      closeNavDrawer,
    ],
  );

  return (
    <OverlayContext.Provider value={value}>{children}</OverlayContext.Provider>
  );
}

export function useOverlay(): OverlayContextValue {
  const ctx = useContext(OverlayContext);
  if (!ctx) {
    throw new Error('useOverlay must be used within an OverlayProvider');
  }
  return ctx;
}
