"use client"

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabaseClient";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { theme } from "@/theme/theme";
import toast, { Toaster } from "react-hot-toast";

export default function Login() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    if (!identifier.trim()) {
      toast.error("Please enter your email or phone number");
      setLoading(false);
      return;
    }
    if (!password.trim()) {
      toast.error("Please enter your password");
      setLoading(false);
      return;
    }

    const payload = identifier.includes("@")
      ? { email: identifier, password }
      : { email: "", password };

    const { error: authError, data } = await supabase.auth.signInWithPassword(payload);
    setLoading(false);

    if (authError) {
      if (authError.message.includes("Invalid login credentials")) {
        toast.error("Invalid email/phone or password. Please try again.");
      } else if (authError.message.includes("Too many requests")) {
        toast.error("Too many attempts. Please wait a moment and try again.");
      } else {
        toast.error(authError.message);
      }
    } else if (data?.user) {
      toast.success("Login successful!");
      router.push("/dashboard");
    }
  };

  useEffect(() => {
    document.body.style.fontFamily = theme.font.family;
  }, []);

  return (
    <>
      <Toaster position="top-right" />
      <div className="min-h-screen flex items-center justify-center bg-background font-sans px-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary/20">
              <span className="text-xl font-bold text-white">A</span>
            </div>
            <h1 className="text-2xl font-bold text-foreground">Welcome back</h1>
            <p className="text-muted-foreground mt-1">Sign in to your account</p>
          </div>
          
          <Card className="w-full bg-white/80 backdrop-blur-sm border border-border/30 shadow-sm">
            <CardContent className="p-6">
              <form onSubmit={handleLogin} className="flex flex-col gap-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Email or Phone</label>
                  <Input
                    type="text"
                    placeholder="you@example.com"
                    value={identifier}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setIdentifier(e.target.value)}
                    disabled={loading}
                    className="h-11 text-base bg-background border-border/50 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Password</label>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                    disabled={loading}
                    className="h-11 text-base bg-background border-border/50 focus:ring-primary"
                  />
                </div>
                <Button type="submit" loading={loading} className="h-11 text-base font-medium mt-2">
                  {loading ? "Signing in..." : "Sign In"}
                </Button>
              </form>
              <div className="mt-6 text-sm text-muted-foreground text-center">
                Don't have an account? <a href="/auth/register" className="text-primary font-medium hover:underline">Register</a>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
