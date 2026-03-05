"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useDarkMode } from "@/components/DarkModeProvider";
import { MoonIcon, SunIcon, HomeIcon, LogOutIcon, UsersIcon, BuildingIcon, PlusIcon, TrashIcon, MailIcon } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

interface Facility {
  id: string;
  name: string;
  type: string;
  registration_number: string;
  description: string;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  country: string;
  phone: string;
  email: string;
  website: string;
  emergency_contact: string;
  is_active: boolean;
  created_at: string;
}

interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: string;
  created_at: string;
}

interface FacilityInvitation {
  id: string;
  facility_id: string;
  facility_name?: string;
  email: string;
  role: string;
  position: string;
  status: string;
  created_at: string;
}

export default function AdminDashboard() {
  const { darkMode, toggleDarkMode } = useDarkMode();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [invitations, setInvitations] = useState<FacilityInvitation[]>([]);
  const [showAddFacility, setShowAddFacility] = useState(false);
  const [showInviteStaff, setShowInviteStaff] = useState(false);
  const [loadingFacility, setLoadingFacility] = useState(false);
  const [loadingInvite, setLoadingInvite] = useState(false);
  const [loadingAction, setLoadingAction] = useState(false);
  const [newFacility, setNewFacility] = useState({
    name: "",
    type: "clinic",
    registration_number: "",
    description: "",
    address: "",
    city: "",
    state: "",
    zip_code: "",
    country: "Indonesia",
    phone: "",
    email: "",
    website: "",
    emergency_contact: "",
  });
  const [inviteData, setInviteData] = useState({
    facility_id: "",
    email: "",
    role: "staff",
    position: "",
    department: "",
  });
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

      if (!profileData || profileData.role !== "admin") {
        router.push("/dashboard");
        return;
      }

      await loadData();
      setLoading(false);
    }
    checkUser();
  }, [router]);

  async function loadData() {
    const { data: facs } = await supabase.from("facilities").select("*").order("created_at", { ascending: false });
    if (facs) setFacilities(facs);

    const { data: usrs } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
    if (usrs) setUsers(usrs);

    const { data: invs } = await supabase
      .from("facility_invitations")
      .select("*, facilities(name)")
      .order("created_at", { ascending: false });
    
    if (invs) {
      setInvitations(invs.map(inv => ({
        ...inv,
        facility_name: inv.facilities?.name
      })));
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/auth/login");
  }

  async function handleAddFacility(e: React.FormEvent) {
    e.preventDefault();
    setLoadingFacility(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoadingFacility(false);
      return;
    }

    const { error } = await supabase.from("facilities").insert({
      ...newFacility,
      admin_id: user.id,
    });

    setLoadingFacility(false);
    if (error) {
      toast.error("Failed to add facility: " + error.message);
    } else {
      setShowAddFacility(false);
      setNewFacility({
        name: "",
        type: "clinic",
        registration_number: "",
        description: "",
        address: "",
        city: "",
        state: "",
        zip_code: "",
        country: "Indonesia",
        phone: "",
        email: "",
        website: "",
        emergency_contact: "",
      });
      await loadData();
      toast.success("Facility added successfully!");
    }
  }

  async function handleDeleteFacility(id: string) {
    if (!confirm("Are you sure you want to delete this facility?")) return;
    await supabase.from("facilities").delete().eq("id", id);
    await loadData();
  }

  async function handleToggleFacilityActive(id: string, isActive: boolean) {
    await supabase.from("facilities").update({ is_active: !isActive }).eq("id", id);
    await loadData();
  }

  async function handleInviteStaff(e: React.FormEvent) {
    e.preventDefault();
    setLoadingInvite(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoadingInvite(false);
      return;
    }

    const token = Math.random().toString(36).substring(2) + Date.now().toString(36);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const { error } = await supabase.from("facility_invitations").insert({
      facility_id: inviteData.facility_id,
      email: inviteData.email,
      role: inviteData.role,
      position: inviteData.position,
      department: inviteData.department,
      invited_by: user.id,
      token,
      expires_at: expiresAt.toISOString(),
    });

    setLoadingInvite(false);
    if (error) {
      toast.error("Failed to send invitation: " + error.message);
    } else {
      setShowInviteStaff(false);
      setInviteData({
        facility_id: "",
        email: "",
        role: "staff",
        position: "",
        department: "",
      });
      await loadData();
    }
  }

  async function updateUserRole(userId: string, role: string) {
    await supabase.from("profiles").update({ role }).eq("id", userId);
    await loadData();
  }

  const navItems = [
    { id: "overview", label: "Overview", icon: HomeIcon },
    { id: "facilities", label: "Facilities", icon: BuildingIcon },
    { id: "staff", label: "Staff & Invites", icon: UsersIcon },
    { id: "users", label: "Users", icon: UsersIcon },
  ];

  const facilityTypes = [
    { value: "clinic", label: "Clinic" },
    { value: "hospital", label: "Hospital" },
    { value: "diagnostic_center", label: "Diagnostic Center" },
    { value: "pharmacy", label: "Pharmacy" },
  ];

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
            <span className="text-lg font-semibold text-foreground">Appointify</span>
            <span className="hidden md:inline text-xs px-2 py-1 rounded-full bg-red-100 text-red-700 font-medium">Admin</span>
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
              <p className="text-muted-foreground text-sm mt-1">System administration and management.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-border/30 hover:border-border/60 transition-colors shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm text-muted-foreground font-medium">Total Facilities</p>
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <BuildingIcon size={20} className="text-primary" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-foreground">{facilities.length}</p>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-border/30 hover:border-border/60 transition-colors shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm text-muted-foreground font-medium">Active Facilities</p>
                  <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                    <BuildingIcon size={20} className="text-green-600" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-foreground">{facilities.filter(f => f.is_active).length}</p>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-border/30 hover:border-border/60 transition-colors shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm text-muted-foreground font-medium">Pending Invites</p>
                  <div className="w-10 h-10 rounded-xl bg-yellow-100 flex items-center justify-center">
                    <MailIcon size={20} className="text-yellow-600" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-foreground">{invitations.filter(i => i.status === "pending").length}</p>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-border/30 hover:border-border/60 transition-colors shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm text-muted-foreground font-medium">Total Users</p>
                  <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                    <UsersIcon size={20} className="text-blue-600" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-foreground">{users.length}</p>
              </div>
            </div>
            
            {activeTab === "facilities" && (
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-border/30">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">All Facilities</h2>
                  <Button onClick={() => setShowAddFacility(!showAddFacility)} className="flex items-center gap-2">
                    <PlusIcon size={16} />
                    Add Facility
                  </Button>
                </div>

                {showAddFacility && (
                  <form onSubmit={handleAddFacility} className="mb-6 p-4 bg-muted/30 rounded-xl">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="md:col-span-2">
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">Facility Name *</label>
                        <Input placeholder="e.g., Sehat Clinic" value={newFacility.name} onChange={e => setNewFacility({...newFacility, name: e.target.value})} required />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">Type *</label>
                        <select 
                          className="h-10 px-3 rounded-md border border-border/50 bg-background text-sm w-full"
                          value={newFacility.type}
                          onChange={e => setNewFacility({...newFacility, type: e.target.value})}
                        >
                          {facilityTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">Registration Number</label>
                        <Input placeholder="e.g., 123456789" value={newFacility.registration_number} onChange={e => setNewFacility({...newFacility, registration_number: e.target.value})} />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">Phone</label>
                        <Input placeholder="e.g., +62xxx" value={newFacility.phone} onChange={e => setNewFacility({...newFacility, phone: e.target.value})} />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">Email</label>
                        <Input type="email" placeholder="contact@facility.com" value={newFacility.email} onChange={e => setNewFacility({...newFacility, email: e.target.value})} />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">Website</label>
                        <Input placeholder="https://..." value={newFacility.website} onChange={e => setNewFacility({...newFacility, website: e.target.value})} />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">Emergency Contact</label>
                        <Input placeholder="Emergency phone" value={newFacility.emergency_contact} onChange={e => setNewFacility({...newFacility, emergency_contact: e.target.value})} />
                      </div>
                      <div className="md:col-span-3">
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">Address</label>
                        <Input placeholder="Full address" value={newFacility.address} onChange={e => setNewFacility({...newFacility, address: e.target.value})} />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">City</label>
                        <Input placeholder="City" value={newFacility.city} onChange={e => setNewFacility({...newFacility, city: e.target.value})} />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">State/Province</label>
                        <Input placeholder="State" value={newFacility.state} onChange={e => setNewFacility({...newFacility, state: e.target.value})} />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">ZIP Code</label>
                        <Input placeholder="ZIP" value={newFacility.zip_code} onChange={e => setNewFacility({...newFacility, zip_code: e.target.value})} />
                      </div>
                      <div className="md:col-span-3">
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">Description</label>
                        <textarea 
                          className="w-full px-3 py-2 rounded-md border border-border/50 bg-background text-sm"
                          placeholder="Brief description of the facility"
                          rows={3}
                          value={newFacility.description}
                          onChange={e => setNewFacility({...newFacility, description: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button type="submit" loading={loadingFacility}>Save Facility</Button>
                      <Button type="button" onClick={() => setShowAddFacility(false)} className="bg-muted text-foreground hover:bg-muted/80 border border-border/50">Cancel</Button>
                    </div>
                  </form>
                )}

                {facilities.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No facilities yet. Add your first facility!</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border/30">
                          <th className="text-left text-sm font-medium text-muted-foreground pb-3">Name</th>
                          <th className="text-left text-sm font-medium text-muted-foreground pb-3">Type</th>
                          <th className="text-left text-sm font-medium text-muted-foreground pb-3">Location</th>
                          <th className="text-left text-sm font-medium text-muted-foreground pb-3">Contact</th>
                          <th className="text-left text-sm font-medium text-muted-foreground pb-3">Status</th>
                          <th className="text-left text-sm font-medium text-muted-foreground pb-3">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {facilities.map((fac) => (
                          <tr key={fac.id} className="border-b border-border/20">
                            <td className="py-3">
                              <p className="font-medium text-foreground">{fac.name}</p>
                              <p className="text-xs text-muted-foreground">{fac.registration_number}</p>
                            </td>
                            <td className="py-3">
                              <span className={`text-xs px-2 py-1 rounded-full ${
                                fac.type === "hospital" ? "bg-red-100 text-red-700" :
                                fac.type === "diagnostic_center" ? "bg-purple-100 text-purple-700" :
                                fac.type === "pharmacy" ? "bg-orange-100 text-orange-700" :
                                "bg-green-100 text-green-700"
                              }`}>
                                {fac.type}
                              </span>
                            </td>
                            <td className="py-3 text-sm text-foreground">
                              {fac.city ? `${fac.city}, ${fac.state || fac.country}` : "-"}
                            </td>
                            <td className="py-3 text-sm text-foreground">
                              {fac.email || fac.phone || "-"}
                            </td>
                            <td className="py-3">
                              <span className={`text-xs px-2 py-1 rounded-full ${fac.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}>
                                {fac.is_active ? "Active" : "Inactive"}
                              </span>
                            </td>
                            <td className="py-3">
                              <div className="flex gap-2">
                                <Button 
                                  onClick={() => handleToggleFacilityActive(fac.id, fac.is_active)} 
                                  className="text-xs px-2 py-1 h-7 bg-muted text-foreground hover:bg-muted/80"
                                >
                                  {fac.is_active ? "Deactivate" : "Activate"}
                                </Button>
                                <Button onClick={() => handleDeleteFacility(fac.id)} className="p-1 h-7 w-7 bg-red-100 hover:bg-red-200 text-red-600">
                                  <TrashIcon size={14} />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === "staff" && (
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-border/30">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">Staff Invitations</h2>
                  <Button onClick={() => setShowInviteStaff(!showInviteStaff)} className="flex items-center gap-2">
                    <PlusIcon size={16} />
                    Invite Staff
                  </Button>
                </div>

                {showInviteStaff && (
                  <form onSubmit={handleInviteStaff} className="mb-6 p-4 bg-muted/30 rounded-xl">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">Facility *</label>
                        <select 
                          className="h-10 px-3 rounded-md border border-border/50 bg-background text-sm w-full"
                          value={inviteData.facility_id}
                          onChange={e => setInviteData({...inviteData, facility_id: e.target.value})}
                          required
                        >
                          <option value="">Select Facility</option>
                          {facilities.filter(f => f.is_active).map(f => (
                            <option key={f.id} value={f.id}>{f.name}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">Staff Email *</label>
                        <Input type="email" placeholder="staff@email.com" value={inviteData.email} onChange={e => setInviteData({...inviteData, email: e.target.value})} required />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">Role</label>
                        <select 
                          className="h-10 px-3 rounded-md border border-border/50 bg-background text-sm w-full"
                          value={inviteData.role}
                          onChange={e => setInviteData({...inviteData, role: e.target.value})}
                        >
                          <option value="staff">Staff</option>
                          <option value="manager">Manager</option>
                          <option value="doctor">Doctor</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">Position</label>
                        <Input placeholder="e.g., Receptionist" value={inviteData.position} onChange={e => setInviteData({...inviteData, position: e.target.value})} />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground mb-1 block">Department</label>
                        <Input placeholder="e.g., Front Desk" value={inviteData.department} onChange={e => setInviteData({...inviteData, department: e.target.value})} />
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button type="submit" loading={loadingInvite}>Send Invitation</Button>
                      <Button type="button" onClick={() => setShowInviteStaff(false)} className="bg-muted text-foreground hover:bg-muted/80 border border-border/50">Cancel</Button>
                    </div>
                  </form>
                )}

                {invitations.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No pending invitations. Invite staff to manage facilities!</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border/30">
                          <th className="text-left text-sm font-medium text-muted-foreground pb-3">Email</th>
                          <th className="text-left text-sm font-medium text-muted-foreground pb-3">Facility</th>
                          <th className="text-left text-sm font-medium text-muted-foreground pb-3">Role</th>
                          <th className="text-left text-sm font-medium text-muted-foreground pb-3">Position</th>
                          <th className="text-left text-sm font-medium text-muted-foreground pb-3">Status</th>
                          <th className="text-left text-sm font-medium text-muted-foreground pb-3">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {invitations.map((inv) => (
                          <tr key={inv.id} className="border-b border-border/20">
                            <td className="py-3 font-medium text-foreground">{inv.email}</td>
                            <td className="py-3 text-sm text-foreground">{inv.facility_name}</td>
                            <td className="py-3">
                              <span className={`text-xs px-2 py-1 rounded-full ${
                                inv.role === "manager" ? "bg-blue-100 text-blue-700" :
                                inv.role === "doctor" ? "bg-green-100 text-green-700" :
                                "bg-gray-100 text-gray-700"
                              }`}>
                                {inv.role}
                              </span>
                            </td>
                            <td className="py-3 text-sm text-foreground">{inv.position || "-"}</td>
                            <td className="py-3">
                              <span className={`text-xs px-2 py-1 rounded-full ${
                                inv.status === "pending" ? "bg-yellow-100 text-yellow-700" :
                                inv.status === "accepted" ? "bg-green-100 text-green-700" :
                                "bg-red-100 text-red-700"
                              }`}>
                                {inv.status}
                              </span>
                            </td>
                            <td className="py-3 text-sm text-muted-foreground">
                              {new Date(inv.created_at).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === "users" && (
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-border/30">
                <h2 className="text-lg font-semibold mb-4">All Users</h2>
                {users.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No users yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border/30">
                          <th className="text-left text-sm font-medium text-muted-foreground pb-3">Name</th>
                          <th className="text-left text-sm font-medium text-muted-foreground pb-3">Email</th>
                          <th className="text-left text-sm font-medium text-muted-foreground pb-3">Role</th>
                          <th className="text-left text-sm font-medium text-muted-foreground pb-3">Joined</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((usr) => (
                          <tr key={usr.id} className="border-b border-border/20">
                            <td className="py-3 font-medium text-foreground">{usr.full_name || "N/A"}</td>
                            <td className="py-3 text-sm text-foreground">{usr.email}</td>
                            <td className="py-3">
                              <select 
                                value={usr.role}
                                onChange={(e) => updateUserRole(usr.id, e.target.value)}
                                className={`text-xs px-2 py-1 rounded-full font-medium border-0 cursor-pointer ${
                                  usr.role === "admin" ? "bg-red-100 text-red-700" :
                                  usr.role === "facility" ? "bg-blue-100 text-blue-700" :
                                  "bg-green-100 text-green-700"
                                }`}
                              >
                                <option value="patient">Patient</option>
                                <option value="facility">Facility</option>
                                <option value="admin">Admin</option>
                              </select>
                            </td>
                            <td className="py-3 text-sm text-muted-foreground">
                              {new Date(usr.created_at).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === "overview" && (
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-border/30">
                <h2 className="text-lg font-semibold mb-4">System Overview</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="p-4 bg-muted/30 border-0">
                    <h3 className="font-medium mb-2">Facilities</h3>
                    <p className="text-sm text-muted-foreground">Manage clinics, hospitals, and other healthcare facilities</p>
                  </Card>
                  <Card className="p-4 bg-muted/30 border-0">
                    <h3 className="font-medium mb-2">Staff Management</h3>
                    <p className="text-sm text-muted-foreground">Invite and manage staff for each facility</p>
                  </Card>
                  <Card className="p-4 bg-muted/30 border-0">
                    <h3 className="font-medium mb-2">Users</h3>
                    <p className="text-sm text-muted-foreground">Control user roles and access levels</p>
                  </Card>
                  <Card className="p-4 bg-muted/30 border-0">
                    <h3 className="font-medium mb-2">Appointments</h3>
                    <p className="text-sm text-muted-foreground">View and manage all appointments across facilities</p>
                  </Card>
                </div>
              </div>
            )}
          </section>
        </main>
        
        <footer className="w-full py-4 text-center bg-white/50 border-t border-border/30 text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} Appointify. All rights reserved.
        </footer>
      </div>
    </>
  );
}
