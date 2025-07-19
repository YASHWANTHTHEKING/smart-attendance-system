export interface ClassPeriod {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
}

export interface Student {
  id: string;
  name: string;
  rollNumber: string;
  classPeriodId: string;
  photoDataUrl: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  classPeriodId: string;
  date: string; // YYYY-MM-DD
  status: 'present' | 'absent';
}
