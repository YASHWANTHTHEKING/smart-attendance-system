import { School } from 'lucide-react';
import { LoginForm } from '@/components/login-form';

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="flex flex-col items-center space-y-4">
        <div className="flex items-center space-x-3 text-primary">
          <School className="h-10 w-10" />
          <h1 className="text-4xl font-bold tracking-tight">
            FaceTrack Attendance
          </h1>
        </div>
        <p className="text-lg text-muted-foreground">
          Welcome back! Please sign in to manage attendance.
        </p>
      </div>
      <div className="mt-8 w-full max-w-md">
        <LoginForm />
      </div>
    </main>
  );
}
