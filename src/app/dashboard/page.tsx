"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { useDarkMode } from "@/components/DarkModeProvider";
import { MoonIcon, SunIcon, CalendarIcon, UsersIcon, HomeIcon, SettingsIcon, LogOutIcon, BuildingIcon, StethoscopeIcon } from "lucide-react";

type UserRole = "admin" | "facility" | "patient";

interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
}

export default function Dashboard() {
  const { darkMode, toggleDarkMode } = useDarkMode();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const router = useRouter();

  useEffect(() => {
    async function checkUser() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/auth/login");
        return;
      }

      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (profileData) {
        setProfile(profileData);
        if (profileData.role === "patient") {
          router.push("/dashboard/patient");
        } else if (profileData.role === "facility") {
          router.push("/dashboard/facility");
        } else if (profileData.role === "admin") {
          router.push("/dashboard/admin");
        }
      }
      setLoading(false);
    }
    checkUser();
  }, [router]);

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/auth/login");
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <p>Redirecting to your dashboard...</p>
    </div>
  );
}
