import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import AuthLayout from "@/components/AuthLayout";
import { KeyRound } from "lucide-react";

export default function ResetPassword() {
  return (
    <AuthLayout icon={KeyRound} title="Reset your password" subtitle="Check your email for a reset link">
      <p className="text-sm text-muted-foreground text-center mb-6">
        Firebase has sent you a password reset email. Click the link in that email to set a new password, then return here to log in.
      </p>
      <Link to="/login">
        <Button className="w-full h-12">Back to login</Button>
      </Link>
    </AuthLayout>
  );
}
