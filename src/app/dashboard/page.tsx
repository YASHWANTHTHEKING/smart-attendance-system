import { PageHeader } from "@/components/common/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Clock, Percent, UserCheck } from "lucide-react";

const stats = [
  { title: "Overall Attendance", value: "92%", icon: Percent, color: "text-blue-500" },
  { title: "Classes Today", value: "4", icon: Clock, color: "text-orange-500" },
  { title: "Present Today", value: "128", icon: UserCheck, color: "text-green-500" },
  { title: "Completed Today", value: "1/4", icon: CheckCircle2, color: "text-purple-500" },
];

export default function DashboardPage() {
  return (
    <>
      <PageHeader 
        title="Dashboard" 
        description="Welcome back, Teacher! Here's your attendance overview." 
      />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-5 w-5 text-muted-foreground ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Today's Schedule</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Your scheduled classes for today will appear here.</p>
            {/* A list of classes would be rendered here */}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Recent attendance markings and student enrollments will be shown here.</p>
            {/* A log of recent activities would be rendered here */}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
