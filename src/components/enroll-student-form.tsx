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
import { generateStudentImage } from "@/ai/flows/generate-student-image";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

const formSchema = z.object({
  name: z.string().min(2, "Student name must be at least 2 characters."),
  rollNumber: z.string().min(1, "Roll number is required."),
  classPeriodId: z.string({ required_error: "Please select a class." }),
});

export function EnrollStudentForm({ onFinished }: { onFinished: () => void }) {
  const { addStudent } = useStudents();
  const { classes, isLoaded } = useClassPeriods();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      rollNumber: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
      const selectedClass = classes.find(c => c.id === values.classPeriodId);
      if (!selectedClass) {
        throw new Error("Selected class not found.");
      }
      
      const { toast: toastPromise } = toast({
        title: "Generating Student Image...",
        description: "The AI is creating a profile picture. This may take a moment.",
      });

      const result = await generateStudentImage({
        studentName: values.name,
        className: selectedClass.name,
      });

      if (!result.studentImageDataUri) {
        throw new Error("Failed to generate student image.");
      }

      addStudent({
        ...values,
        photoDataUrl: result.studentImageDataUri,
      });

      toastPromise.update({
        id: toastPromise.id,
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
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="space-y-4">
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
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isSubmitting ? "Enrolling..." : "Enroll Student"}
        </Button>
      </form>
    </Form>
  );
}
