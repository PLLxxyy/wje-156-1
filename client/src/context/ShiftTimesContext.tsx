import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { ShiftTimes, SHIFT_SHORT } from '../types';
import { getShiftTimes } from '../api';
import { useAuth } from './AuthContext';

interface ShiftTimesContextType {
  shiftTimes: ShiftTimes | null;
  loading: boolean;
  refreshShiftTimes: () => Promise<void>;
  getShiftLabel: (shift: string) => string;
}

const ShiftTimesContext = createContext<ShiftTimesContextType>({
  shiftTimes: null,
  loading: true,
  refreshShiftTimes: async () => {},
  getShiftLabel: () => '',
});

export function ShiftTimesProvider({ children }: { children: ReactNode }) {
  const [shiftTimes, setShiftTimes] = useState<ShiftTimes | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const loadShiftTimes = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getShiftTimes();
      setShiftTimes(data as ShiftTimes);
    } catch {
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadShiftTimes();
    } else {
      setShiftTimes(null);
      setLoading(false);
    }
  }, [user, loadShiftTimes]);

  const getShiftLabel = useCallback((shift: string): string => {
    const shortName = SHIFT_SHORT[shift] || shift;
    if (shiftTimes && shiftTimes[shift as keyof ShiftTimes]) {
      const t = shiftTimes[shift as keyof ShiftTimes];
      return `${shortName} (${t.start}-${t.end})`;
    }
    return shortName;
  }, [shiftTimes]);

  return (
    <ShiftTimesContext.Provider value={{ shiftTimes, loading, refreshShiftTimes: loadShiftTimes, getShiftLabel }}>
      {children}
    </ShiftTimesContext.Provider>
  );
}

export function useShiftTimes() {
  return useContext(ShiftTimesContext);
}
