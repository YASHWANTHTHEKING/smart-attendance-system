import { PageHeader } from "@/components/common/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AttendancePage() {
  return (
    <>
      <PageHeader
        title="Take Attendance"
        description="Select a class to start taking attendance."
      />
      <Card>
        <CardHeader>
          <CardTitle>Attendance Interface</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-16 border-2 border-dashed rounded-lg">
            <h3 className="text-lg font-medium">Coming Soon</h3>
            <p className="text-sm text-muted-foreground mt-2">
              The interface for face recognition and manual attendance will be here.
            </p>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
