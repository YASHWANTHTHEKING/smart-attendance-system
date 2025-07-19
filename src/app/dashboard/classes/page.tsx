"use client";

import * as React from "react";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { PlusCircle, Clock } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AddClassForm } from "@/components/add-class-form";
import { useClassPeriods } from "@/hooks/use-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function ClassesPage() {
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const { classes, isLoaded } = useClassPeriods();

  return (
    <>
      <PageHeader 
        title="Class Periods"
        description="Manage your class schedules and time slots."
      >
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add New Class
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Class Period</DialogTitle>
            </DialogHeader>
            <AddClassForm onFinished={() => setIsDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </PageHeader>
      
      {isLoaded && classes.length === 0 && (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
          <h3 className="text-lg font-medium">No Classes Found</h3>
          <p className="text-sm text-muted-foreground mt-2">
            Get started by adding your first class period.
          </p>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {!isLoaded && Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-6 w-3/4" />
            </CardHeader>
            <CardContent>
               <Skeleton className="h-4 w-1/2" />
            </CardContent>
          </Card>
        ))}

        {isLoaded && classes.map((classPeriod) => (
          <Card key={classPeriod.id} className="transition-all hover:shadow-md">
            <CardHeader>
              <CardTitle className="text-xl">{classPeriod.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center text-muted-foreground">
                <Clock className="mr-2 h-4 w-4" />
                <span>{classPeriod.startTime} - {classPeriod.endTime}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
