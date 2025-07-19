"use client";

import * as React from 'react';
import Image from 'next/image';
import { PageHeader } from "@/components/common/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAttendance, useStudents, useClassPeriods } from "@/hooks/use-store";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { FileDown } from 'lucide-react';

export default function ReportsPage() {
  const { attendance, isLoaded: attendanceLoaded } = useAttendance();
  const { students, isLoaded: studentsLoaded } = useStudents();
  const { classes, isLoaded: classesLoaded } = useClassPeriods();

  const isDataLoaded = attendanceLoaded && studentsLoaded && classesLoaded;

  const getStudentInfo = React.useCallback((studentId: string) => {
    return students.find(s => s.id === studentId);
  }, [students]);

  const getClassName = React.useCallback((classPeriodId: string) => {
    const classInfo = classes.find(c => c.id === classPeriodId);
    if (classInfo) {
        return classInfo.name;
    }
    return "General";
  }, [classes]);

  const enrichedAttendance = React.useMemo(() => {
    return attendance.map(record => {
      const student = getStudentInfo(record.studentId);
      return {
        ...record,
        studentName: student?.name || 'Unknown Student',
        studentPhoto: student?.photoDataUrl,
        studentDept: student?.department,
        studentYear: student?.year,
        className: getClassName(record.classPeriodId),
        formattedDate: format(new Date(record.date), 'PPP'),
        formattedTime: record.timestamp ? format(new Date(record.timestamp), 'p') : 'N/A',
      };
    }).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  }, [attendance, getStudentInfo, getClassName]);

  const handleDownloadCSV = () => {
    if (!enrichedAttendance.length) return;

    const headers = ['Student Name', 'Department', 'Year', 'Date', 'Time', 'Status'];
    const csvContent = [
      headers.join(','),
      ...enrichedAttendance.map(record => 
        [
          `"${record.studentName}"`,
          record.studentDept,
          record.studentYear,
          record.formattedDate,
          record.formattedTime,
          record.status
        ].join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if(link.download !== undefined) { // feature detection
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `attendance-report-${format(new Date(), 'yyyy-MM-dd')}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
  };


  return (
    <>
      <PageHeader
        title="Attendance Reports"
        description="View and export attendance logs."
      >
        <Button onClick={handleDownloadCSV} disabled={!isDataLoaded || enrichedAttendance.length === 0}>
          <FileDown className="mr-2" />
          Download CSV
        </Button>
      </PageHeader>
      <Card>
        <CardHeader>
          <CardTitle>Attendance Log</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">Photo</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!isDataLoaded && Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-10 w-10 rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[150px]" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[120px]" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[120px]" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[80px]" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-[80px]" /></TableCell>
                  </TableRow>
                ))}
                {isDataLoaded && enrichedAttendance.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                      No attendance records found. Start by taking attendance.
                    </TableCell>
                  </TableRow>
                )}
                {isDataLoaded && enrichedAttendance.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell>
                      {record.studentPhoto ? (
                        <Image
                          src={record.studentPhoto}
                          alt={record.studentName}
                          width={40}
                          height={40}
                          className="rounded-full"
                        />
                      ) : (
                        <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-xs">?</div>
                      )}
                    </TableCell>
                    <TableCell className="font-medium">{record.studentName}</TableCell>
                    <TableCell>{record.studentDept}</TableCell>
                    <TableCell>{record.studentYear}</TableCell>
                    <TableCell>{record.formattedDate}</TableCell>
                    <TableCell>{record.formattedTime}</TableCell>
                    <TableCell>
                      <Badge variant={record.status === 'present' ? 'default' : 'destructive'} 
                             className={record.status === 'present' ? 'bg-green-500' : ''}>
                        {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
