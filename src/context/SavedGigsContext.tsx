import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { GIGS_DATABASE } from '../data/gigs';
import type { Gig } from '../types/gig';
import { readStorageJson, writeStorageJson } from '../utils/storage';

const SAVED_GIGS_STORAGE_KEY = 'jmusicspot_saved_gigs';

function loadInitialSavedIds(): string[] {
  const parsed = readStorageJson<unknown>(SAVED_GIGS_STORAGE_KEY, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((item): item is string => typeof item === 'string');
}

interface SavedGigsContextValue {
  savedIds: readonly string[];
  savedGigs: readonly Gig[];
  savedCount: number;
  isSaved: (gigId: string) => boolean;
  toggleSave: (gigId: string) => void;
  removeSaved: (gigId: string) => void;
}

const SavedGigsContext = createContext<SavedGigsContextValue | null>(null);

export function SavedGigsProvider({ children }: { children: ReactNode }) {
  const [savedIds, setSavedIds] = useState<string[]>(loadInitialSavedIds);

  useEffect(() => {
    writeStorageJson(SAVED_GIGS_STORAGE_KEY, savedIds);
  }, [savedIds]);

  const savedIdSet = useMemo(() => new Set(savedIds), [savedIds]);

  const savedGigs = useMemo(
    () => GIGS_DATABASE.filter((gig) => savedIdSet.has(gig.id)),
    [savedIdSet],
  );

  const isSaved = useCallback(
    (gigId: string) => savedIdSet.has(gigId),
    [savedIdSet],
  );

  const toggleSave = useCallback((gigId: string) => {
    setSavedIds((prev) =>
      prev.includes(gigId)
        ? prev.filter((id) => id !== gigId)
        : [...prev, gigId],
    );
  }, []);

  const removeSaved = useCallback((gigId: string) => {
    setSavedIds((prev) => prev.filter((id) => id !== gigId));
  }, []);

  const value = useMemo<SavedGigsContextValue>(
    () => ({
      savedIds,
      savedGigs,
      savedCount: savedIds.length,
      isSaved,
      toggleSave,
      removeSaved,
    }),
    [savedIds, savedGigs, isSaved, toggleSave, removeSaved],
  );

  return (
    <SavedGigsContext.Provider value={value}>
      {children}
    </SavedGigsContext.Provider>
  );
}

export function useSavedGigs(): SavedGigsContextValue {
  const ctx = useContext(SavedGigsContext);
  if (!ctx) {
    throw new Error('useSavedGigs must be used within a SavedGigsProvider');
  }
  return ctx;
}
