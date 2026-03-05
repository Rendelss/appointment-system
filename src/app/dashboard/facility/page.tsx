"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { Card } from "@/components/ui/card";
import { useDarkMode } from "@/components/DarkModeProvider";
import { MoonIcon, SunIcon, CalendarIcon, HomeIcon, LogOutIcon, ClockIcon, UsersIcon, SettingsIcon } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

interface Appointment {
  id: string;
  scheduled_date: string;
  scheduled_time: string;
  status: string;
  profiles?: { full_name: string; email: string };
}

interface Facility {
  id: string;
  name: string;
  type: string;
}

export default function FacilityDashboard() {
  const { darkMode, toggleDarkMode } = useDarkMode();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [facility, setFacility] = useState<Facility | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const router = useRouter();

  useEffect(() => {
    async function checkUser() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/auth/login");
        return;
      }
      setUser(user);

      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (!profileData || profileData.role !== "facility") {
        router.push("/dashboard");
        return;
      }

      const { data: facilityData } = await supabase
        .from("facilities")
        .select("*")
        .eq("admin_id", user.id)
        .single();

      if (facilityData) {
        setFacility(facilityData);

        const { data: appts } = await supabase
          .from("appointments")
          .select("*, profiles(full_name, email)")
          .eq("facility_id", facilityData.id)
          .order("scheduled_date", { ascending: false })
          .limit(10);

        if (appts) setAppointments(appts);
      }
      setLoading(false);
    }
    checkUser();
  }, [router]);

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/auth/login");
  }

  async function updateAppointmentStatus(appointmentId: string, status: string) {
    setUpdatingId(appointmentId);
    const { error } = await supabase
      .from("appointments")
      .update({ status })
      .eq("id", appointmentId);

    setUpdatingId(null);
    if (error) {
      toast.error("Failed to update appointment");
    } else {
      setAppointments(appointments.map(a => 
        a.id === appointmentId ? { ...a, status } : a
      ));
      toast.success("Appointment updated successfully!");
    }
  }

  const navItems = [
    { id: "overview", label: "Overview", icon: HomeIcon },
    { id: "appointments", label: "Appointments", icon: CalendarIcon },
    { id: "patients", label: "Patients", icon: UsersIcon },
    { id: "schedule", label: "Schedule", icon: ClockIcon },
    { id: "settings", label: "Settings", icon: SettingsIcon },
  ];

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    confirmed: "bg-green-100 text-green-800",
    cancelled: "bg-red-100 text-red-800",
    completed: "bg-blue-100 text-blue-800",
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <>
      <Toaster position="top-right" />
      <div className="min-h-screen flex flex-col bg-background text-foreground font-sans transition-colors duration-300"> 
        <header className="w-full px-6 py-4 flex items-center justify-between bg-white/80 backdrop-blur-md border-b border-border/30 sticky top-0 z-50">
          <span className="flex items-center gap-3">
            <button className="md:hidden p-1 hover:bg-muted rounded-lg transition-colors" aria-label="Open navigation" onClick={() => setDrawerOpen(true)}>
              <svg width="24" height="24" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16"/></svg>
            </button>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-lg shadow-primary/20">
              <span className="text-sm font-bold text-white">A</span>
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-semibold text-foreground">Appointify</span>
              {facility && <span className="text-xs text-muted-foreground">{facility.name}</span>}
            </div>
            <span className="hidden md:inline text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">Facility</span>
          </span>
          <div className="flex items-center gap-3">
            <Button type="button" aria-label="Toggle dark mode" onClick={toggleDarkMode} className="w-10 h-10 rounded-full bg-muted hover:bg-muted/80 border border-border/50 p-0 flex items-center justify-center shadow-none">
              {darkMode ? <MoonIcon size={18} /> : <SunIcon size={18} />}
            </Button>
            <Button onClick={handleSignOut} className="px-4 py-2 bg-muted hover:bg-muted/80 text-foreground rounded-lg font-medium transition-colors shadow-none border border-border/50 flex items-center gap-2">
              <LogOutIcon size={16} />
            </Button>
          </div>
        </header>
        
        <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)}>
          <nav className="flex flex-col gap-1 mt-4">
            {navItems.map((item) => (
              <button 
                key={item.id}
                className={`w-full text-left px-4 py-3 rounded-lg transition-all font-medium text-base flex items-center gap-3 ${activeTab === item.id ? 'bg-primary text-white' : 'hover:bg-primary/10 hover:text-primary text-foreground'}`} 
                onClick={() => { setActiveTab(item.id); setDrawerOpen(false); }}
              >
                <item.icon size={20} />
                {item.label}
              </button>
            ))}
          </nav>
        </Drawer>

        <main className="flex-1 w-full flex gap-0">
          <aside className="hidden md:flex flex-col w-56 h-[calc(100vh-73px)] sticky top-[73px] py-6 px-4 border-r border-border/30 bg-white/50">
            <nav className="flex flex-col gap-1">
              {navItems.map((item) => (
                <button 
                  key={item.id}
                  className={`w-full text-left px-4 py-3 rounded-lg transition-all font-medium text-sm flex items-center gap-3 ${activeTab === item.id ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'hover:bg-primary/10 hover:text-primary text-foreground'}`} 
                  onClick={() => setActiveTab(item.id)}
                >
                  <item.icon size={18} />
                  {item.label}
                </button>
              ))}
            </nav>
          </aside>
          
          <section className="flex-1 flex flex-col gap-6 p-6 md:p-8">
            <div className="mb-2">
              <h1 className="text-2xl font-bold text-foreground">
                {navItems.find(n => n.id === activeTab)?.label || "Dashboard"}
              </h1>
              <p className="text-muted-foreground text-sm mt-1">Manage your facility and appointments.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-border/30 hover:border-border/60 transition-colors shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm text-muted-foreground font-medium">Pending</p>
                  <div className="w-10 h-10 rounded-xl bg-yellow-100 flex items-center justify-center">
                    <ClockIcon size={20} className="text-yellow-600" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-foreground">{appointments.filter(a => a.status === "pending").length}</p>
                <p className="text-xs text-muted-foreground mt-1">awaiting</p>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-border/30 hover:border-border/60 transition-colors shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm text-muted-foreground font-medium">Today</p>
                  <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                    <CalendarIcon size={20} className="text-green-600" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-foreground">{appointments.filter(a => a.scheduled_date === new Date().toISOString().split('T')[0]).length}</p>
                <p className="text-xs text-muted-foreground mt-1">appointments</p>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-border/30 hover:border-border/60 transition-colors shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm text-muted-foreground font-medium">Completed</p>
                  <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                    <UsersIcon size={20} className="text-blue-600" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-foreground">{appointments.filter(a => a.status === "completed").length}</p>
                <p className="text-xs text-muted-foreground mt-1">visits</p>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-border/30 hover:border-border/60 transition-colors shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm text-muted-foreground font-medium">Total</p>
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <HomeIcon size={20} className="text-primary" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-foreground">{appointments.length}</p>
                <p className="text-xs text-muted-foreground mt-1">appointments</p>
              </div>
            </div>
            
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-border/30">
              <h2 className="text-lg font-semibold mb-4">Recent Appointments</h2>
              {appointments.length === 0 ? (
                <p className="text-muted-foreground text-sm">No appointments yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border/30">
                        <th className="text-left text-sm font-medium text-muted-foreground pb-3">Patient</th>
                        <th className="text-left text-sm font-medium text-muted-foreground pb-3">Date</th>
                        <th className="text-left text-sm font-medium text-muted-foreground pb-3">Time</th>
                        <th className="text-left text-sm font-medium text-muted-foreground pb-3">Status</th>
                        <th className="text-left text-sm font-medium text-muted-foreground pb-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {appointments.map((apt) => (
                        <tr key={apt.id} className="border-b border-border/20">
                          <td className="py-3">
                            <p className="font-medium text-foreground">{apt.profiles?.full_name || "N/A"}</p>
                            <p className="text-xs text-muted-foreground">{apt.profiles?.email}</p>
                          </td>
                          <td className="py-3 text-sm text-foreground">{apt.scheduled_date}</td>
                          <td className="py-3 text-sm text-foreground">{apt.scheduled_time}</td>
                          <td className="py-3">
                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[apt.status] || "bg-gray-100 text-gray-800"}`}>
                              {apt.status}
                            </span>
                          </td>
                          <td className="py-3">
                            <div className="flex gap-2">
                              {apt.status === "pending" && (
                                <>
                                  <Button 
                                    onClick={() => updateAppointmentStatus(apt.id, "confirmed")}
                                    disabled={updatingId === apt.id}
                                    loading={updatingId === apt.id}
                                    className="text-xs px-2 py-1 h-7 bg-green-500 hover:bg-green-600"
                                  >
                                    Confirm
                                  </Button>
                                  <Button 
                                    onClick={() => updateAppointmentStatus(apt.id, "cancelled")}
                                    disabled={updatingId === apt.id}
                                    loading={updatingId === apt.id}
                                    className="text-xs px-2 py-1 h-7 bg-red-500 hover:bg-red-600"
                                  >
                                    Cancel
                                  </Button>
                                </>
                              )}
                              {apt.status === "confirmed" && (
                                <Button 
                                  onClick={() => updateAppointmentStatus(apt.id, "completed")}
                                  disabled={updatingId === apt.id}
                                  loading={updatingId === apt.id}
                                  className="text-xs px-2 py-1 h-7 bg-blue-500 hover:bg-blue-600"
                                >
                                  Complete
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        </main>
        
        <footer className="w-full py-4 text-center bg-white/50 border-t border-border/30 text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} Appointify. All rights reserved.
        </footer>
      </div>
    </>
  );
}
