
import { useState, useEffect, useRef, useCallback } from 'react';

export type SaveStatus = 'IDLE' | 'SAVING' | 'SAVED' | 'ERROR';

export function useAutoSave<T>(
  value: T,
  onSave: (val: T) => void | Promise<void>,
  delay: number = 1000
) {
  const [status, setStatus] = useState<SaveStatus>('IDLE');
  const initialRender = useRef(true);
  const lastSavedValue = useRef<string>(JSON.stringify(value));
  // Use ReturnType<typeof setTimeout> to support both browser (number) and Node (object) environments
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Function to perform the save immediately
  const saveNow = useCallback(async (val: T) => {
    try {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setStatus('SAVING');
      await onSave(val);
      lastSavedValue.current = JSON.stringify(val);
      setStatus('SAVED');
    } catch (err) {
      console.error("Auto-save failed", err);
      setStatus('ERROR');
    }
  }, [onSave]);

  useEffect(() => {
    if (initialRender.current) {
      initialRender.current = false;
      return;
    }

    const valueString = JSON.stringify(value);
    
    // If value hasn't effectively changed, do nothing
    if (valueString === lastSavedValue.current) {
      return;
    }

    setStatus('SAVING');
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      saveNow(value);
    }, delay);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [value, delay, saveNow]);

  return { status, saveNow };
}