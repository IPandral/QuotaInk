import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  fetchLatestRelease,
  getBuildTimeRelease,
  type ReleaseInfo,
} from '../lib/release';

interface ReleaseContextValue {
  release: ReleaseInfo;
  isSyncing: boolean;
}

const initialRelease = getBuildTimeRelease();

const ReleaseContext = createContext<ReleaseContextValue>({
  release: initialRelease,
  isSyncing: false,
});

export function ReleaseProvider({ children }: { children: React.ReactNode }) {
  const [release, setRelease] = useState<ReleaseInfo>(() => getBuildTimeRelease());
  const [isSyncing, setIsSyncing] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    fetchLatestRelease()
      .then((liveRelease) => {
        if (!active) return;
        if (liveRelease) {
          setRelease(liveRelease);
        }
      })
      .finally(() => {
        if (active) {
          setIsSyncing(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <ReleaseContext.Provider value={{ release, isSyncing }}>
      {children}
    </ReleaseContext.Provider>
  );
}

export function useRelease(): ReleaseContextValue {
  return useContext(ReleaseContext);
}
