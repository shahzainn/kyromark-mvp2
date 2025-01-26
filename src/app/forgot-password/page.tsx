"use client"

import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";

export default function ForgotPasswordPage() {
  const router = useRouter();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    // Handle forgot password logic here
    console.log("Password reset link sent");
    router.push("/confirmation?action=forgot-password");
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-3">
          <CardTitle>Forgot Password</CardTitle>
          <CardDescription>Enter your email below to reset your password</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="m@example.com" required />
            </div>
            <Button type="submit" className="w-full bg-[rgb(59,130,246)] hover:bg-[rgb(59,130,246)]/90">
              Send Reset Link
            </Button>
            <div className="text-center text-sm">
              Remember your password?{" "}
              <a href="/login" className="underline underline-offset-4 hover:text-blue-500">
                Head back to login
              </a>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
} 