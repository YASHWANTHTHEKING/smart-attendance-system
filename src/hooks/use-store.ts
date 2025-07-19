"use client";

import { useState, useEffect, useCallback } from 'react';
import type { ClassPeriod, Student } from '@/lib/types';

function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error(error);
    }
  };

  return [storedValue, setValue];
}

export function useClassPeriods() {
  const [classes, setClasses] = useLocalStorage<ClassPeriod[]>('classPeriods', []);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const addClass = useCallback((newClass: Omit<ClassPeriod, 'id'>) => {
    setClasses(prev => [...prev, { ...newClass, id: crypto.randomUUID() }]);
  }, [setClasses]);
  
  const getClassById = useCallback((id: string) => {
    return classes.find(c => c.id === id);
  }, [classes]);

  return { classes, addClass, isLoaded, getClassById };
}

export function useStudents() {
  const [students, setStudents] = useLocalStorage<Student[]>('students', []);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const addStudent = useCallback((newStudent: Omit<Student, 'id'>) => {
    setStudents(prev => [...prev, { ...newStudent, id: crypto.randomUUID() }]);
  }, [setStudents]);

  return { students, addStudent, isLoaded };
}
