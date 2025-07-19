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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useClassPeriods, useStudents } from "@/hooks/use-store";
import { useToast } from "@/hooks/use-toast";
import { Camera, Loader2, User, RefreshCcw } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import Image from "next/image";

const formSchema = z.object({
  name: z.string().min(2, "Student name must be at least 2 characters."),
  rollNumber: z.string().min(1, "Roll number is required."),
  classPeriodId: z.string({ required_error: "Please select a class." }),
  photoDataUrl: z.string().min(1, "A photo is required."),
});

export function EnrollStudentForm({ onFinished }: { onFinished: () => void }) {
  const { addStudent } = useStudents();
  const { classes, isLoaded } = useClassPeriods();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [hasCameraPermission, setHasCameraPermission] = React.useState<boolean | null>(null);
  const [capturedImage, setCapturedImage] = React.useState<string | null>(null);

  const videoRef = React.useRef<HTMLVideoElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      rollNumber: "",
      photoDataUrl: "",
    },
  });

  React.useEffect(() => {
    const getCameraPermission = async () => {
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
    };

    getCameraPermission();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [toast]);

  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    if (!context) return;
    context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
    const dataUri = canvas.toDataURL('image/jpeg');
    setCapturedImage(dataUri);
    form.setValue("photoDataUrl", dataUri);
    // Stop video stream after capture
    if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
    }
  };

  const handleRetake = () => {
     setCapturedImage(null);
     form.setValue("photoDataUrl", "");
     if(videoRef.current){
        navigator.mediaDevices.getUserMedia({ video: true })
            .then(stream => {
                if(videoRef.current) videoRef.current.srcObject = stream;
            })
            .catch(err => console.error(err));
     }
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
        <div className="space-y-4">
           <div className="relative aspect-video w-full bg-muted rounded-md overflow-hidden flex items-center justify-center">
                {capturedImage ? (
                    <Image src={capturedImage} alt="Captured student photo" layout="fill" objectFit="contain" />
                ) : (
                    <>
                        <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                        <canvas ref={canvasRef} className="hidden" />
                        {hasCameraPermission === false && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                                <Alert variant="destructive" className="w-auto">
                                    <AlertTitle>Camera Required</AlertTitle>
                                </Alert>
                            </div>
                        )}
                         {hasCameraPermission === true && (
                            <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
                                <Button type="button" size="icon" className="rounded-full h-12 w-12" onClick={handleCapture}>
                                    <Camera />
                                </Button>
                            </div>
                         )}
                    </>
                )}
                 {capturedImage && (
                     <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
                        <Button type="button" size="icon" className="rounded-full h-12 w-12" onClick={handleRetake}>
                            <RefreshCcw />
                        </Button>
                    </div>
                 )}
           </div>
            <FormField
              control={form.control}
              name="photoDataUrl"
              render={({ field }) => (
                <FormItem className="hidden">
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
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
            name="rollNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Roll Number</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., A-101" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="classPeriodId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Class</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger disabled={!isLoaded}>
                      <SelectValue placeholder="Select a class to assign" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {isLoaded && classes.length > 0 ? (
                      classes.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))
                    ) : (
                      <SelectItem value="loading" disabled>
                        {isLoaded ? "No classes available" : "Loading classes..."}
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <Button type="submit" className="w-full" disabled={isSubmitting || !capturedImage}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isSubmitting ? "Enrolling..." : "Enroll Student"}
        </Button>
      </form>
    </Form>
  );
}
