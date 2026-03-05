import { useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { Button, Input } from "@/components/ui";
import { useRouter } from "next/navigation";
import { useDarkMode } from "@/components/DarkModeProvider";

export default function BookAppointment() {
  const [doctorId, setDoctorId] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");
  const [error, setError] = useState("");
  const { darkMode, toggleDarkMode } = useDarkMode();
  const router = useRouter();

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/auth/login");
  }

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    // Replace with actual patient ID from auth context
    const patientId = "demo-patient-id";
    const { error } = await supabase.from("appointments").insert([
      { doctor_id: doctorId, patient_id: patientId, appointment_time: appointmentTime }
    ]);
    if (error) setError(error.message);
  };

  return (
    <div className={`min-h-screen flex flex-col bg-background text-foreground font-sans transition-colors duration-300 ${darkMode ? 'dark' : ''}`}> 
      {/* Topbar */}
      <header className="w-full px-4 py-3 flex items-center justify-between bg-card border-b border-border shadow-sm">
        <span className="flex items-center gap-2">
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="32" height="32" rx="8" fill="currentColor" />
            <text x="16" y="21" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="16" fontWeight="bold" fill="white">A</text>
          </svg>
          <span className="text-xl font-bold text-primary tracking-tight">Appointify</span>
        </span>
        <div className="flex items-center gap-2">
          <Button type="button" aria-label="Toggle dark mode" onClick={toggleDarkMode} className="bg-transparent shadow-none text-foreground text-lg">
            {darkMode ? "🌙" : "☀️"}
          </Button>
          <Button onClick={handleSignOut} className="ml-2 bg-muted text-foreground hover:bg-muted/80 border border-border/50">Sign Out</Button>
        </div>
      </header>
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <form onSubmit={handleBook} className="space-y-4 w-full max-w-sm mx-auto">
          <Input
            type="text"
            placeholder="Doctor ID"
            value={doctorId}
            onChange={e => setDoctorId(e.target.value)}
            required
          />
          <Input
            type="datetime-local"
            placeholder="Appointment Time"
            value={appointmentTime}
            onChange={e => setAppointmentTime(e.target.value)}
            required
          />
          {error && <div className="text-red-500">{error}</div>}
          <Button type="submit" className="w-full">Book Appointment</Button>
        </form>
      </main>
      <footer className="w-full py-4 text-center bg-card border-t border-border text-sm text-muted-foreground">
        &copy; {new Date().getFullYear()} Appointify. All rights reserved.
      </footer>
    </div>
  );
}
