"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { CheckCircle2, Mail, UserPlus } from "lucide-react";

function ConfirmationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const action = searchParams.get('action');

  const getContent = () => {
    switch (action) {
      case "forgot-password":
        return {
          icon: <Mail className="w-12 h-12 text-green-500 mx-auto mb-4" />,
          title: "Check Your Email",
          message: "A reset link has been sent to your email.",
          instruction: "Can't find the email? Check your spam folder or request another link."
        };
      case "sign-up":
        return {
          icon: <UserPlus className="w-12 h-12 text-green-500 mx-auto mb-4" />,
          title: "Welcome Aboard! 🎉", 
          message: "Your account has been successfully created. We're excited to have you join us!",
          instruction: "You can now log in to access all features of KyroMark."
        };
      default:
        return {
          icon: <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-4" />,
          title: "Success!",
          message: "Action completed successfully.",
          instruction: "You can now proceed to login."
        };
    }
  };

  const content = getContent();

  const handleRedirect = () => {
    router.push("/login");
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <div>{content.icon}</div>
        <CardTitle className="text-2xl">{content.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <p className="text-center text-lg">{content.message}</p>
          <p className="text-center text-sm text-muted-foreground">{content.instruction}</p>
        </div>
        <Button onClick={handleRedirect} className="w-full">
          Continue to Login
        </Button>
      </CardContent>
    </Card>
  );
}

export default function ConfirmationPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <Suspense fallback={<div>Loading...</div>}>
        <ConfirmationContent />
      </Suspense>
    </div>
  );
}