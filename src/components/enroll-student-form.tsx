"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useStudents } from "@/hooks/use-store";
import { useToast } from "@/hooks/use-toast";
import { Camera, Loader2, RefreshCcw } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import Image from "next/image";

const formSchema = z.object({
  name: z.string().min(2, "Student name must be at least 2 characters."),
  department: z.string().min(2, "Department is required."),
  year: z.string().min(1, "Year is required."),
  photoDataUrl: z.string().url("A photo is required."),
});

export function EnrollStudentForm({ onFinished }: { onFinished: () => void }) {
  const { addStudent } = useStudents();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [hasCameraPermission, setHasCameraPermission] = React.useState<boolean | null>(null);
  const [capturedImage, setCapturedImage] = React.useState<string | null>(null);
  const [isVideoReady, setIsVideoReady] = React.useState(false);

  const videoRef = React.useRef<HTMLVideoElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      department: "",
      year: "",
      photoDataUrl: "",
    },
  });

  const getCameraPermission = React.useCallback(async () => {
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
  }, [toast]);

  React.useEffect(() => {
    if (!capturedImage) {
        getCameraPermission();
    }

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [getCameraPermission, capturedImage]);

  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current || !isVideoReady) {
        toast({
            variant: "destructive",
            title: "Camera not ready",
            description: "Please wait for the video feed to start.",
        });
        return;
    }
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    if (!context) return;

    context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
    const dataUri = canvas.toDataURL('image/jpeg');
    setCapturedImage(dataUri);
    form.setValue("photoDataUrl", dataUri, { shouldValidate: true });

    // Stop video stream after capture
    if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
    }
  };

  const handleRetake = () => {
     setCapturedImage(null);
     form.setValue("photoDataUrl", "");
     setIsVideoReady(false);
     getCameraPermission();
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
      addStudent(values);

      toast({
        title: "Student Enrolled!",
        description: `${values.name} has been successfully enrolled.`,
      });

      onFinished();
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Enrollment Failed",
        description: error instanceof Error ? error.message : "An unknown error occurred.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
           <div className="relative aspect-video w-full bg-muted rounded-md overflow-hidden flex items-center justify-center border">
                {capturedImage ? (
                    <Image src={capturedImage} alt="Captured student photo" layout="fill" objectFit="contain" />
                ) : (
                    <>
                        <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                        <canvas ref={canvasRef} className="hidden" />
                        {hasCameraPermission === false && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/50 p-4">
                                <Alert variant="destructive" className="w-auto">
                                    <AlertTitle>Camera Required</AlertTitle>
                                    <AlertDescription>Enable camera access to continue.</AlertDescription>
                                </Alert>
                            </div>
                        )}
                    </>
                )}
           </div>
           
           <div className="flex justify-center">
             {!capturedImage ? (
                <Button type="button" size="lg" onClick={handleCapture} disabled={!hasCameraPermission || !isVideoReady}>
                    <Camera className="mr-2" />
                    Capture Photo
                </Button>
             ) : (
                <Button type="button" size="lg" variant="outline" onClick={handleRetake}>
                    <RefreshCcw className="mr-2"/>
                    Retake Photo
                </Button>
             )}
           </div>
           
            <FormField
              control={form.control}
              name="photoDataUrl"
              render={({ field }) => (
                <FormItem className="h-0">
                  <FormControl>
                    <Input type="hidden" {...field} />
                  </FormControl>
                  <FormMessage className="text-center"/>
                </FormItem>
              )}
            />

          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Student Name</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., John Doe" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="department"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Department</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Computer Science" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="year"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Year</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., 2nd Year" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
       
        <Button type="submit" className="w-full" disabled={isSubmitting || !capturedImage}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isSubmitting ? "Enrolling..." : "Enroll Student"}
        </Button>
      </form>
    </Form>
  );
}
