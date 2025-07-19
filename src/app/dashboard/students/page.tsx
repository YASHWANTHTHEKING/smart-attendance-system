"use client";

import * as React from "react";
import Image from 'next/image';
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { EnrollStudentForm } from "@/components/enroll-student-form";
import { useStudents, useClassPeriods } from "@/hooks/use-store";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function StudentsPage() {
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const { students, isLoaded: studentsLoaded } = useStudents();
  const { getClassById, isLoaded: classesLoaded } = useClassPeriods();

  const isLoaded = studentsLoaded && classesLoaded;

  return (
    <>
      <PageHeader 
        title="Students"
        description="Enroll new students and manage existing ones."
      >
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Enroll Student
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Enroll New Student</DialogTitle>
            </DialogHeader>
            <EnrollStudentForm onFinished={() => setIsDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </PageHeader>
      
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Photo</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Roll Number</TableHead>
              <TableHead>Class</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!isLoaded && Array.from({length: 3}).map((_, i) => (
              <TableRow key={i}>
                <TableCell><Skeleton className="h-10 w-10 rounded-full" /></TableCell>
                <TableCell><Skeleton className="h-4 w-[150px]" /></TableCell>
                <TableCell><Skeleton className="h-4 w-[80px]" /></TableCell>
                <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
              </TableRow>
            ))}
            {isLoaded && students.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center">
                  No students enrolled yet.
                </TableCell>
              </TableRow>
            )}
            {isLoaded && students.map((student) => {
              const studentClass = getClassById(student.classPeriodId);
              return (
                <TableRow key={student.id}>
                  <TableCell>
                    <Image
                      src={student.photoDataUrl}
                      alt={student.name}
                      width={40}
                      height={40}
                      className="rounded-full"
                    />
                  </TableCell>
                  <TableCell className="font-medium">{student.name}</TableCell>
                  <TableCell>{student.rollNumber}</TableCell>
                  <TableCell>
                    {studentClass ? <Badge variant="outline">{studentClass.name}</Badge> : 'N/A'}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
