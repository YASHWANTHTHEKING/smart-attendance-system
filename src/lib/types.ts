export interface ClassPeriod {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
}

export interface Student {
  id: string;
  name: string;
  department: string;
  year: string;
  photoDataUrl: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  classPeriodId: string; // Kept for now, but might need to be refactored if classes are fully removed
  date: string; // YYYY-MM-DD
  status: 'present' | 'absent';
  timestamp: number;
}
