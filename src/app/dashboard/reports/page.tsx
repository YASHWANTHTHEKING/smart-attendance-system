import { PageHeader } from "@/components/common/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ReportsPage() {
  return (
    <>
      <PageHeader
        title="Attendance Reports"
        description="View and export attendance logs."
      />
       <Card>
        <CardHeader>
          <CardTitle>Reports and Exports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-16 border-2 border-dashed rounded-lg">
            <h3 className="text-lg font-medium">Coming Soon</h3>
            <p className="text-sm text-muted-foreground mt-2">
              Detailed attendance logs with filtering and CSV export functionality will be available here.
            </p>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
