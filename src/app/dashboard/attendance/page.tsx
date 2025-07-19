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
import { Camera, Check, Loader2, User, Users, X } from 'lucide-react';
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
  const [recognizedStudents, setRecognizedStudents] = React.useState<Student[]>([]);
  const [isVideoReady, setIsVideoReady] = React.useState(false);

  const videoRef = React.useRef<HTMLVideoElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  const today = format(new Date(), 'yyyy-MM-dd');

  React.useEffect(() => {
    async function getCameraPermission() {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          setHasCameraPermission(true);
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.onloadedmetadata = () => {
              setIsVideoReady(true);
            };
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
      } else {
        setHasCameraPermission(false);
        toast({
            variant: 'destructive',
            title: 'Camera Not Supported',
            description: 'Your browser does not support camera access.',
          });
      }
    }
    getCameraPermission();

    return () => {
      // Cleanup: stop video stream when component unmounts
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [toast]);

  const allStudents = useStudents().students;

  const attendanceForToday = React.useMemo(() => {
    if (!selectedClassId) return [];
    return getAttendanceByClassAndDate(selectedClassId, today);
  }, [selectedClassId, today, getAttendanceByClassAndDate]);


  const handleRecognize = async () => {
    if (!videoRef.current || !canvasRef.current || !isVideoReady) {
        toast({
            variant: 'destructive',
            title: 'Camera Not Ready',
            description: 'Please wait for the camera to initialize.',
        });
        return;
    }
    setIsRecognizing(true);
    setRecognizedStudents([]);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    if (!context) {
        setIsRecognizing(false);
        return;
    };
    
    context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
    const capturedImageDataUri = canvas.toDataURL('image/jpeg');

    try {
      const result = await recognizeStudent({
        capturedImageDataUri,
        students: allStudents, // We check against all students now
      });

      if (result.studentIds && result.studentIds.length > 0) {
        const foundStudents = result.studentIds.map(id => students.find(s => s.id === id)).filter((s): s is Student => !!s);
        
        if (foundStudents.length > 0) {
          setRecognizedStudents(foundStudents);
          toast({
            title: 'Students Recognized',
            description: `${foundStudents.length} student(s) identified.`,
          });
        } else {
           toast({ variant: "destructive", title: 'Recognition Failed', description: 'Could not find a match for the detected students.' });
        }
      } else {
        toast({ variant: "destructive", title: 'Recognition Failed', description: 'Could not find any students in the image.' });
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

  const handleMarkAttendance = (studentId: string, status: 'present' | 'absent') => {
    const classIdForRecord = selectedClassId ?? 'default-class';

    addAttendanceRecord({
      studentId: studentId,
      classPeriodId: classIdForRecord,
      date: today,
      status,
    });
    
    const student = students.find(s => s.id === studentId);
    if(student) {
        toast({
            title: "Attendance Marked",
            description: `${student.name} marked as ${status}.`
        });
    }

    // Remove the student from the recognized list after marking
    setRecognizedStudents(prev => prev.filter(s => s.id !== studentId));
  }
  
  const getStudentStatus = (studentId: string) => {
    const record = attendanceForToday.find(r => r.studentId === studentId);
    return record?.status;
  }

  return (
    <>
      <PageHeader
        title="Take Attendance"
        description="Use the camera to recognize students and mark their attendance."
      />
      <div className="grid gap-8 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Attendance Camera</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="relative">
                <video ref={videoRef} className="w-full aspect-video rounded-md bg-muted border" autoPlay muted playsInline />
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
            
            <Button onClick={handleRecognize} disabled={!hasCameraPermission || isRecognizing || !studentsLoaded || !isVideoReady} className="w-full">
              {isRecognizing ? <Loader2 className="animate-spin" /> : <Camera />}
              <span>{isRecognizing ? 'Recognizing...' : 'Recognize Students'}</span>
            </Button>
            
            {recognizedStudents.length > 0 && (
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Users />
                            Recognized Students ({recognizedStudents.length})
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 max-h-60 overflow-y-auto">
                        {recognizedStudents.map(student => (
                            <div key={student.id} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                                <div className="flex items-center gap-3">
                                    <Image src={student.photoDataUrl} alt={student.name} width={40} height={40} className="rounded-full" />
                                    <div>
                                        <p className="font-bold">{student.name}</p>
                                        <p className="text-sm text-muted-foreground">{student.department} - {student.year}</p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Button size="icon" className="h-9 w-9 bg-green-500 hover:bg-green-600" onClick={() => handleMarkAttendance(student.id, 'present')}>
                                        <Check className="h-5 w-5" />
                                    </Button>
                                    <Button size="icon" variant="destructive" className="h-9 w-9" onClick={() => handleMarkAttendance(student.id, 'absent')}>
                                        <X className="h-5 w-5" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            )}

          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>All Enrolled Students</CardTitle>
             <p className="text-sm text-muted-foreground">A list of all students in the system.</p>
          </CardHeader>
          <CardContent>
            {!studentsLoaded && <p>Loading students...</p>}
            {studentsLoaded && (
              <div className="space-y-3 max-h-[60vh] overflow-y-auto">
                {allStudents.length > 0 ? allStudents.map(student => (
                  <div key={student.id} className="flex items-center justify-between p-2 rounded-md border">
                    <div className="flex items-center gap-3">
                      <Image src={student.photoDataUrl} alt={student.name} width={40} height={40} className="rounded-full" />
                      <div>
                        <p className="font-medium">{student.name}</p>
                        <p className="text-xs text-muted-foreground">{student.department} - {student.year}</p>
                      </div>
                    </div>
                  </div>
                )) : (
                    <p className="text-muted-foreground text-center py-4">No students enrolled in the system.</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
