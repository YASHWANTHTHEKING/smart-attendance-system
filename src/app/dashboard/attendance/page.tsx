'use client';

import * as React from 'react';
import { PageHeader } from '@/components/common/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useClassPeriods, useStudents, useAttendance } from '@/hooks/use-store';
import { Button } from '@/components/ui/button';
import { Camera, Check, Loader2, User, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { recognizeStudent } from '@/ai/flows/recognize-student-flow';
import Image from 'next/image';
import { format } from 'date-fns';
import type { Student } from '@/lib/types';
import { Badge } from '@/components/ui/badge';

export default function AttendancePage() {
  const { classes, isLoaded: classesLoaded } = useClassPeriods();
  const { students, isLoaded: studentsLoaded } = useStudents();
  const { addAttendanceRecord, getAttendanceByClassAndDate } = useAttendance();
  const { toast } = useToast();

  const [selectedClassId, setSelectedClassId] = React.useState<string | null>(null);
  const [hasCameraPermission, setHasCameraPermission] = React.useState<boolean | null>(null);
  const [isRecognizing, setIsRecognizing] = React.useState(false);
  const [recognizedStudent, setRecognizedStudent] = React.useState<Student | null>(null);

  const videoRef = React.useRef<HTMLVideoElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  const today = format(new Date(), 'yyyy-MM-dd');

  React.useEffect(() => {
    async function getCameraPermission() {
      if (!selectedClassId) return;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings.',
        });
      }
    }
    getCameraPermission();

    return () => {
      // Cleanup: stop video stream when component unmounts or class changes
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [selectedClassId, toast]);

  const studentsInClass = React.useMemo(() => {
    if (!selectedClassId) return [];
    return students.filter(s => s.classPeriodId === selectedClassId);
  }, [selectedClassId, students]);
  
  const attendanceForToday = React.useMemo(() => {
    if (!selectedClassId) return [];
    return getAttendanceByClassAndDate(selectedClassId, today);
  }, [selectedClassId, today, getAttendanceByClassAndDate]);


  const handleRecognize = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setIsRecognizing(true);
    setRecognizedStudent(null);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    if (!context) return;
    context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);

    const capturedImageDataUri = canvas.toDataURL('image/jpeg');

    try {
      const result = await recognizeStudent({
        capturedImageDataUri,
        students: studentsInClass,
      });

      if (result.studentId) {
        const student = students.find(s => s.id === result.studentId);
        if (student) {
          setRecognizedStudent(student);
          toast({
            title: 'Student Recognized',
            description: `${student.name} identified.`,
          });
        } else {
           toast({ variant: "destructive", title: 'Recognition Failed', description: 'Could not find a match.' });
        }
      } else {
        toast({ variant: "destructive", title: 'Recognition Failed', description: 'Could not find a match.' });
      }
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Recognition Error',
        description: 'An error occurred during face recognition.',
      });
    } finally {
      setIsRecognizing(false);
    }
  };

  const handleMarkAttendance = (status: 'present' | 'absent') => {
    if (!recognizedStudent || !selectedClassId) return;

    addAttendanceRecord({
      studentId: recognizedStudent.id,
      classPeriodId: selectedClassId,
      date: today,
      status,
    });
    
    toast({
        title: "Attendance Marked",
        description: `${recognizedStudent.name} marked as ${status}.`
    });

    setRecognizedStudent(null);
  }
  
  const getStudentStatus = (studentId: string) => {
    const record = attendanceForToday.find(r => r.studentId === studentId);
    return record?.status;
  }

  return (
    <>
      <PageHeader
        title="Take Attendance"
        description="Select a class, use the camera to recognize students, and mark their attendance."
      />
      <div className="grid gap-8 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Attendance Camera</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select onValueChange={setSelectedClassId} disabled={!classesLoaded || !studentsLoaded}>
              <SelectTrigger>
                <SelectValue placeholder="Select a class..." />
              </SelectTrigger>
              <SelectContent>
                {classesLoaded && classes.length > 0 ? (
                  classes.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)
                ) : (
                  <SelectItem value="loading" disabled>Loading classes...</SelectItem>
                )}
              </SelectContent>
            </Select>

            {selectedClassId && (
              <div className="relative">
                <video ref={videoRef} className="w-full aspect-video rounded-md bg-muted" autoPlay muted playsInline />
                <canvas ref={canvasRef} className="hidden" />
                 {hasCameraPermission === false && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-md">
                        <Alert variant="destructive" className="w-auto">
                            <AlertTitle>Camera Access Required</AlertTitle>
                            <AlertDescription>
                                Please allow camera access to use this feature.
                            </AlertDescription>
                        </Alert>
                    </div>
                 )}
              </div>
            )}
            
            <Button onClick={handleRecognize} disabled={!selectedClassId || !hasCameraPermission || isRecognizing} className="w-full">
              {isRecognizing ? <Loader2 className="animate-spin" /> : <Camera />}
              <span>{isRecognizing ? 'Recognizing...' : 'Recognize Student'}</span>
            </Button>
            
            {recognizedStudent && (
                 <Card className="p-4 flex flex-col items-center space-y-4">
                    <Image src={recognizedStudent.photoDataUrl} alt={recognizedStudent.name} width={80} height={80} className="rounded-full" />
                    <div className="text-center">
                        <p className="font-bold text-lg">{recognizedStudent.name}</p>
                        <p className="text-sm text-muted-foreground">Roll: {recognizedStudent.rollNumber}</p>
                    </div>
                    <div className="flex gap-4 w-full">
                        <Button className="w-full" onClick={() => handleMarkAttendance('present')}>
                            <Check /> Present
                        </Button>
                        <Button variant="destructive" className="w-full" onClick={() => handleMarkAttendance('absent')}>
                            <X /> Absent
                        </Button>
                    </div>
                </Card>
            )}

          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Class Roster & Status</CardTitle>
             <p className="text-sm text-muted-foreground">Attendance for {format(new Date(), 'MMMM d, yyyy')}</p>
          </CardHeader>
          <CardContent>
            {!selectedClassId && (
              <div className="flex flex-col items-center justify-center text-center py-16 border-2 border-dashed rounded-lg">
                <User className="h-12 w-12 text-muted-foreground" />
                <h3 className="text-lg font-medium mt-4">Select a class</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Choose a class to see the student roster and today's attendance status.
                </p>
              </div>
            )}
            {selectedClassId && (
              <div className="space-y-3">
                {studentsInClass.length > 0 ? studentsInClass.map(student => (
                  <div key={student.id} className="flex items-center justify-between p-2 rounded-md border">
                    <div className="flex items-center gap-3">
                      <Image src={student.photoDataUrl} alt={student.name} width={40} height={40} className="rounded-full" />
                      <div>
                        <p className="font-medium">{student.name}</p>
                        <p className="text-xs text-muted-foreground">Roll: {student.rollNumber}</p>
                      </div>
                    </div>
                    {getStudentStatus(student.id) === 'present' && <Badge variant="default" className="bg-green-500 hover:bg-green-600">Present</Badge>}
                    {getStudentStatus(student.id) === 'absent' && <Badge variant="destructive">Absent</Badge>}
                    {!getStudentStatus(student.id) && <Badge variant="secondary">Pending</Badge>}
                  </div>
                )) : (
                    <p className="text-muted-foreground text-center py-4">No students enrolled in this class.</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
