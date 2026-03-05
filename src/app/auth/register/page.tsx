"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabaseClient";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { theme } from "@/theme/theme";
import toast, { Toaster } from "react-hot-toast";

type UserRole = "admin" | "patient";

export default function Register() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<UserRole>("patient");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(false);

    if (!fullName.trim()) {
      toast.error("Please enter your full name");
      return;
    }
    if (!email.trim()) {
      toast.error("Please enter your email");
      return;
    }
    if (!password) {
      toast.error("Please enter a password");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);

    const { error: authError, data } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role: role,
        },
      },
    });
    setLoading(false);

    if (authError) {
      if (authError.message.includes("already been registered")) {
        toast.error("This email is already registered. Please login instead.");
      } else if (authError.message.includes("valid email")) {
        toast.error("Please enter a valid email address.");
      } else {
        toast.error(authError.message);
      }
    } else if (data?.user) {
      toast.success("Account created successfully!");
      router.push("/dashboard");
    }
  };

  useEffect(() => {
    document.body.style.fontFamily = theme.font.family;
  }, []);

  const roles = [
    { value: "patient", label: "Patient", icon: "🧑‍🤝‍🧑", desc: "Book and manage appointments" },
    { value: "admin", label: "Admin", icon: "⚙️", desc: "Manage system (demo)" },
  ];

  return (
    <>
      <Toaster position="top-right" />
      <div className="min-h-screen flex items-center justify-center bg-background font-sans px-4 py-8">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary/20">
              <span className="text-xl font-bold text-white">A</span>
            </div>
            <h1 className="text-2xl font-bold text-foreground">Create account</h1>
            <p className="text-muted-foreground mt-1">Get started with Appointify</p>
          </div>
          
          <Card className="w-full bg-white/80 backdrop-blur-sm border border-border/30 shadow-sm">
            <CardContent className="p-6">
              <form onSubmit={handleRegister} className="flex flex-col gap-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Full Name</label>
                  <Input
                    type="text"
                    placeholder="John Doe"
                    value={fullName}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFullName(e.target.value)}
                    disabled={loading}
                    required
                    className="h-11 text-base bg-background border-border/50 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Email</label>
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                    disabled={loading}
                    required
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
                    required
                    className="h-11 text-base bg-background border-border/50 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Confirm Password</label>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfirmPassword(e.target.value)}
                    disabled={loading}
                    required
                    className="h-11 text-base bg-background border-border/50 focus:ring-primary"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-foreground mb-3 block">I am a...</label>
                  <div className="grid grid-cols-2 gap-2">
                    {roles.map((r) => (
                      <button
                        key={r.value}
                        type="button"
                        onClick={() => setRole(r.value as UserRole)}
                        disabled={loading}
                        className={`p-3 rounded-lg border-2 transition-all text-center ${
                          role === r.value
                            ? "border-primary bg-primary/10"
                            : "border-border/30 hover:border-border/60"
                        }`}
                      >
                        <div className="text-2xl mb-1">{r.icon}</div>
                        <div className="text-sm font-medium text-foreground">{r.label}</div>
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    * Facility staff will be added by admin
                  </p>
                </div>

                <Button type="submit" loading={loading} className="h-11 text-base font-medium mt-2">
                  {loading ? "Creating account..." : "Create Account"}
                </Button>
              </form>
              <div className="mt-6 text-sm text-muted-foreground text-center">
                Already have an account? <a href="/auth/login" className="text-primary font-medium hover:underline">Sign In</a>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
