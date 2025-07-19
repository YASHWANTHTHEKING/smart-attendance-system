"use client";

import { useState, useEffect, useCallback } from 'react';
import type { ClassPeriod, Student, AttendanceRecord } from '@/lib/types';

function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void, boolean] {
  const [storedValue, setStoredValue] = useState<T>(initialValue);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const item = window.localStorage.getItem(key);
        if (item) {
          setStoredValue(JSON.parse(item));
        }
      } catch (error) {
        console.error(`Error reading localStorage key “${key}”:`, error);
      } finally {
        setIsLoaded(true);
      }
    }
  }, [key]);

  const setValue = (value: T | ((val: T) => T)) => {
    if (typeof window === 'undefined') {
      console.warn(`Tried to set localStorage key “${key}” even though window is not defined.`)
      return;
    }
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error setting localStorage key “${key}”:`, error);
    }
  };

  return [storedValue, setValue, isLoaded];
}

export function useClassPeriods() {
  const [classes, setClasses, isLoaded] = useLocalStorage<ClassPeriod[]>('classPeriods', []);

  const addClass = useCallback((newClass: Omit<ClassPeriod, 'id'>) => {
    setClasses(prev => [...prev, { ...newClass, id: crypto.randomUUID() }]);
  }, [setClasses]);
  
  const getClassById = useCallback((id: string) => {
    return classes.find(c => c.id === id);
  }, [classes]);

  return { classes, addClass, isLoaded, getClassById };
}

export function useStudents() {
  const [students, setStudents, isLoaded] = useLocalStorage<Student[]>('students', []);

  const addStudent = useCallback((newStudent: Omit<Student, 'id'>) => {
    setStudents(prev => [...prev, { ...newStudent, id: crypto.randomUUID() }]);
  }, [setStudents]);

  return { students, addStudent, isLoaded };
}

export function useAttendance() {
  const [attendance, setAttendance, isLoaded] = useLocalStorage<AttendanceRecord[]>('attendance', []);

  const addAttendanceRecord = useCallback((newRecord: Omit<AttendanceRecord, 'id' | 'timestamp'>) => {
    setAttendance(prev => {
      const recordWithTimestamp = { ...newRecord, timestamp: Date.now() };
      const existingRecordIndex = prev.findIndex(r => r.studentId === recordWithTimestamp.studentId && r.date === recordWithTimestamp.date && r.classPeriodId === recordWithTimestamp.classPeriodId);
      
      if (existingRecordIndex > -1) {
        const updatedAttendance = [...prev];
        updatedAttendance[existingRecordIndex] = { ...updatedAttendance[existingRecordIndex], status: recordWithTimestamp.status, timestamp: recordWithTimestamp.timestamp };
        return updatedAttendance;
      }
      return [...prev, { ...recordWithTimestamp, id: crypto.randomUUID() }];
    });
  }, [setAttendance]);
  
  const getAttendanceByClassAndDate = useCallback((classPeriodId: string, date: string) => {
    return attendance.filter(r => r.classPeriodId === classPeriodId && r.date === date);
  }, [attendance]);

  return { attendance, addAttendanceRecord, getAttendanceByClassAndDate, isLoaded };
}
