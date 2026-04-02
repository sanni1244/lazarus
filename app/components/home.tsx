"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";

interface Project {
  id: string;
  title?: string;
  description?: string;
  url?: string;
  image?: string;
  role?: string;
  tags?: string;
  date?: string;
}

interface Profile {
  greeting?: string;
  name?: string;
  title?: string;
  subtitle?: string;
  description?: string;
  phone?: string;
  portraitImage?: string;
}

export default function Home() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Tab state for Admin
  const [adminTab, setAdminTab] = useState<"profile" | "project">("project");

  const [projects, setProjects] = useState<Project[]>([]);
  const [profile, setProfile] = useState<Profile>({
    greeting: "👋 Hi I'm",
    name: "Alex Robert",
    title: "CREATIVE VISUAL",
    subtitle: "DESIGNER",
    description: "Lead the charge in advocating for our users' needs and desires through design.",
    phone: "(555)-123-4567",
    portraitImage: "",
  });

  // Form states for the Admin Project Workspace
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formUrl, setFormUrl] = useState("");
  const [formImage, setFormImage] = useState("");
  const [formRole, setFormRole] = useState("");
  const [formTags, setFormTags] = useState("");
  const [formDate, setFormDate] = useState("");
  const [projectImageMode, setProjectImageMode] = useState<"url" | "upload">("url");

  // Form states for the Admin Profile Workspace
  const [editProfile, setEditProfile] = useState<Profile>(profile);
  const [profileImageMode, setProfileImageMode] = useState<"url" | "upload">("url");

  // --- DATA FETCHING ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [projectsRes, profileRes] = await Promise.all([fetch("/api/projects"), fetch("/api/profile")]);

        if (projectsRes.ok) {
          const data = await projectsRes.json();
          setProjects(data);
        }
        if (profileRes.ok) {
          const data = await profileRes.json();
          if (data && Object.keys(data).length > 0) {
            setProfile(data);
            setEditProfile(data);
          }
        }
      } catch (error) {
        console.error("Failed to load data", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // --- UTILS ---
  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, setter: (val: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("File is too large. Please keep images under 2MB for database performance.");
        return;
      }
      const base64 = await convertToBase64(file);
      setter(base64);
    }
  };

  // --- AUTHENTICATION ---
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === "LAZARUS") {
      setIsAdmin(true);
      setShowLogin(false);
      setPasswordInput("");
    } else {
      setShowLogin(false);
      setPasswordInput("");
    }
  };

  const handleLogout = () => {
    setIsAdmin(false);
    cancelEdit();
  };

  // --- PROJECT MANAGEMENT ---
  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const projectData = {
      title: formTitle,
      description: formDesc,
      url: formUrl,
      image: formImage,
      role: formRole,
      tags: formTags,
      date: formDate,
    };

    try {
      const method = editingProjectId ? "PUT" : "POST";
      const body = editingProjectId ? { id: editingProjectId, ...projectData } : projectData;

      const response = await fetch("/api/projects", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        const data = await response.json();
        if (editingProjectId) {
          setProjects(projects.map((p) => (p.id === editingProjectId ? data.project : p)));
        } else {
          setProjects([...projects, data.project]);
        }
        cancelEdit();
        alert("Project saved successfully!");
      } else {
        alert("Failed to save project.");
      }
    } catch (error) {
      console.error("Error saving project:", error);
    }
  };

  const startEditProject = (project: Project) => {
    setAdminTab("project");
    setEditingProjectId(project.id);
    setFormTitle(project.title || "");
    setFormDesc(project.description || "");
    setFormUrl(project.url || "");
    setFormImage(project.image || "");
    setFormRole(project.role || "");
    setFormTags(project.tags || "");
    setFormDate(project.date || "");
    setProjectImageMode(project.image?.startsWith("data:image") ? "upload" : "url");
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingProjectId(null);
    setFormTitle("");
    setFormDesc("");
    setFormUrl("");
    setFormImage("");
    setFormRole("");
    setFormTags("");
    setFormDate("");
  };

  const handleDeleteProject = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this project?")) return;
    try {
      const response = await fetch("/api/projects", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (response.ok) {
        setProjects(projects.filter((p) => p.id !== id));
      }
    } catch (error) {
      console.error("Error deleting project:", error);
    }
  };

  // --- PROFILE MANAGEMENT ---
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editProfile),
      });

      if (response.ok) {
        setProfile(editProfile);
        alert("Profile updated successfully!");
      } else {
        alert("Failed to update profile.");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-white font-sans selection:bg-orange-500 selection:text-white pb-24 overflow-x-hidden">
      {/* HEADER & STEALTH ADMIN */}
      <header className="flex justify-between items-center p-6 border-b border-gray-800/50 backdrop-blur-md sticky top-0 z-50">
        {/* Cool Stylized Logo */}
        <div className="text-xl md:text-2xl font-black tracking-[0.2em] flex items-center gap-1 select-none">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-purple-600">PORT</span>
          <span className="text-gray-300">FOLIO</span>
          <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse ml-1"></span>
        </div>

        <div className="flex items-center gap-4">
          {!isAdmin ? (
            <div className="flex items-center gap-2">
              {showLogin && (
                <form onSubmit={handleLogin} className="flex animate-fade-in-right">
                  <input type="password" autoFocus value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} className="bg-transparent border-b border-gray-600 text-sm px-2 py-1 focus:outline-none focus:border-orange-500 transition w-32" />
                  <button type="submit" className="text-gray-500 hover:text-orange-500 px-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                    </svg>
                  </button>
                </form>
              )}
              <button onClick={() => setShowLogin(!showLogin)} className="text-gray-700 hover:text-gray-400 transition cursor-pointer p-2" aria-label="Admin Access">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
                </svg>
              </button>
            </div>
          ) : (
            <button onClick={handleLogout} className="bg-orange-500/10 border border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-white text-xs px-4 py-2 rounded-full transition-all">
              Lock Editor
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12 md:py-20">
        {/* HERO SECTION */}
        <section className="flex flex-col md:flex-row items-center justify-between mb-32 gap-12">
          {isLoading ? (
            <div className="w-full md:w-1/2 space-y-6">
              <div className="h-6 w-32 bg-gray-800 rounded animate-pulse"></div>
              <div className="h-20 w-3/4 bg-gray-800 rounded animate-pulse"></div>
              <div className="h-4 w-1/2 bg-gray-800 rounded animate-pulse"></div>
            </div>
          ) : (
            <div className="w-full md:w-1/2 space-y-6 z-10">
              <p className="text-orange-500 text-lg md:text-xl flex items-center gap-2 font-medium">
                {profile.greeting} {profile.name}
              </p>
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold leading-[1.1] tracking-tight">
                {profile.title} <br />
                <span className="font-serif italic font-light text-gray-400">{profile.subtitle}</span>
              </h1>
              <p className="text-gray-400 text-lg max-w-md leading-relaxed">{profile.description}</p>
              <div className="flex items-center gap-6 pt-6">
                <button className="w-28 h-28 rounded-full bg-gradient-to-tr from-orange-600 to-orange-400 flex items-center justify-center text-sm font-bold tracking-widest hover:scale-105 transition-all shadow-[0_0_30px_rgba(255,107,0,0.3)]">{"LET'S TALK"}</button>
                <div className="text-gray-300 flex items-center gap-3 font-mono">
                  <span className="w-10 h-10 rounded-full border border-gray-700 flex items-center justify-center text-orange-500 bg-gray-900/50">📞</span>
                  {profile.phone}
                </div>
              </div>
            </div>
          )}

          {/* HERO IMAGE */}
          <div className="w-full md:w-1/2 flex justify-center md:justify-end relative">
            <div className="absolute top-1/4 -right-10 w-72 h-72 bg-orange-500 rounded-full mix-blend-multiply filter blur-[100px] opacity-30 animate-pulse"></div>
            <div className="absolute bottom-0 left-10 w-72 h-72 bg-purple-600 rounded-full mix-blend-multiply filter blur-[100px] opacity-20"></div>

            {isLoading ? <div className="w-full max-w-[400px] aspect-[4/5] bg-gray-800 rounded-[40px] animate-pulse"></div> : <div className="w-full max-w-[400px] aspect-[4/5] bg-gray-900 rounded-[40px] border border-gray-800 flex items-center justify-center overflow-hidden z-10 relative shadow-2xl">{profile.portraitImage ? <Image src={profile.portraitImage} alt="Portrait" fill className="object-cover" sizes="(max-width: 768px) 100vw, 400px" priority /> : <span className="text-gray-600 text-sm text-center px-8">Unlock to add a portrait</span>}</div>}
          </div>
        </section>

        {/* PORTFOLIO SECTION */}
        <section className="mb-24 relative z-10">
          <div className="mb-12">
            <h2 className="text-xs font-bold tracking-[0.3em] text-orange-500 mb-3 uppercase flex items-center gap-2">
              <span className="w-8 h-[1px] bg-orange-500"></span> My Work
            </h2>
            <h3 className="text-4xl md:text-5xl font-bold">
              FEATURED <span className="font-serif italic font-light text-gray-500">PROJECTS</span>
            </h3>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
              {[1, 2].map((i) => (
                <div key={i} className="h-[400px] bg-gray-800/50 rounded-xl animate-pulse"></div>
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="py-20 border border-dashed border-gray-800 rounded-xl flex flex-col items-center justify-center text-gray-500">
              <svg className="w-12 h-12 mb-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
              </svg>
              <p>No projects to display.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {projects.map((project) => (
                <div key={project.id} className="group relative flex">
                  <div className="flex-1 overflow-hidden rounded-xs bg-[#111114] border border-gray-800/60 flex flex-col hover:border-gray-600 transition-colors">
                    <div className="relative h-52 w-full shrink-0 overflow-hidden bg-black">
                      <Image src={project.image || "https://via.placeholder.com/600x400?text=No+Image"} alt={project.title || "Project"} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 ease-out" />
                    </div>

                    {/* Auto-expanding Content Area */}
                    <div className="p-6 flex-1 flex flex-col">
                      <div className="flex justify-between items-start mb-2 gap-4">
                        <h4 className="text-xl font-bold text-white leading-tight">{project.title || "Untitled Project"}</h4>
                        {project.date && <span className="text-[10px] text-gray-400 bg-gray-800/50 px-2.5 py-1 rounded-md whitespace-nowrap shrink-0">{project.date}</span>}
                      </div>

                      {project.role && <p className="text-orange-500 text-[10px] font-bold mb-3 uppercase tracking-widest">{project.role}</p>}

                      <p className="text-gray-400 text-sm line-clamp-3 mb-6">{project.description}</p>

                      {/* Footer Area pushed to bottom */}
                      <div className="mt-auto pt-5 border-t border-gray-800/60 flex justify-between items-center">
                        <span className="text-[10px] text-gray-500 font-mono uppercase tracking-wider truncate pr-4">{project.tags}</span>
                        {project.url && (
                          <a href={project.url} target="_blank" rel="noreferrer" className="w-9 h-9 shrink-0 rounded-full bg-[#1A1A1E] flex items-center justify-center hover:bg-gray-700 transition-colors group/btn">
                            <svg className="w-4 h-4 text-gray-300 group-hover/btn:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                            </svg>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Admin Controls */}
                  {isAdmin && (
                    <div className="absolute top-4 right-4 flex gap-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => startEditProject(project)} className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-full shadow-lg transition">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path>
                        </svg>
                      </button>
                      <button onClick={() => handleDeleteProject(project.id)} className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-full shadow-lg transition">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                        </svg>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ADMIN WORKSPACE */}
        {isAdmin && (
          <div className="mt-32 relative">
            <div className="flex items-center justify-center mb-8">
              <div className="bg-gray-900 border border-gray-800 rounded-full p-1 flex gap-1">
                <button onClick={() => setAdminTab("profile")} className={`px-6 py-2 text-sm font-medium rounded-full transition-all ${adminTab === "profile" ? "bg-orange-500 text-white shadow-lg" : "text-gray-400 hover:text-white"}`}>
                  Edit Profile
                </button>
                <button onClick={() => setAdminTab("project")} className={`px-6 py-2 text-sm font-medium rounded-full transition-all ${adminTab === "project" ? "bg-orange-500 text-white shadow-lg" : "text-gray-400 hover:text-white"}`}>
                  Manage Projects
                </button>
              </div>
            </div>

            {/* TAB: PROFILE EDITOR */}
            {adminTab === "profile" && (
              <section className="bg-[#111114] border border-gray-800 p-6 md:p-10 rounded-2xl shadow-2xl relative overflow-hidden animate-fade-in-up">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-600"></div>
                <h2 className="text-2xl font-bold mb-8 text-white">Profile Details</h2>

                <form onSubmit={handleUpdateProfile} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold tracking-wider text-gray-500 uppercase">Greeting</label>
                      <input type="text" value={editProfile.greeting || ""} onChange={(e) => setEditProfile({ ...editProfile, greeting: e.target.value })} className="w-full bg-black/50 border border-gray-800 p-3 rounded-lg focus:border-blue-500 focus:outline-none transition text-white" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold tracking-wider text-gray-500 uppercase">Full Name</label>
                      <input type="text" value={editProfile.name || ""} onChange={(e) => setEditProfile({ ...editProfile, name: e.target.value })} className="w-full bg-black/50 border border-gray-800 p-3 rounded-lg focus:border-blue-500 focus:outline-none transition text-white" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold tracking-wider text-gray-500 uppercase">Main Title</label>
                      <input type="text" value={editProfile.title || ""} onChange={(e) => setEditProfile({ ...editProfile, title: e.target.value })} className="w-full bg-black/50 border border-gray-800 p-3 rounded-lg focus:border-blue-500 focus:outline-none transition text-white" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold tracking-wider text-gray-500 uppercase">Subtitle</label>
                      <input type="text" value={editProfile.subtitle || ""} onChange={(e) => setEditProfile({ ...editProfile, subtitle: e.target.value })} className="w-full bg-black/50 border border-gray-800 p-3 rounded-lg focus:border-blue-500 focus:outline-none transition text-white" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold tracking-wider text-gray-500 uppercase">Phone / Contact</label>
                      <input type="text" value={editProfile.phone || ""} onChange={(e) => setEditProfile({ ...editProfile, phone: e.target.value })} className="w-full bg-black/50 border border-gray-800 p-3 rounded-lg focus:border-blue-500 focus:outline-none transition text-white" />
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-bold tracking-wider text-gray-500 uppercase">Portrait Image</label>
                        <button type="button" onClick={() => setProfileImageMode(profileImageMode === "url" ? "upload" : "url")} className="text-xs text-blue-500 hover:text-blue-400">
                          {profileImageMode === "url" ? "Switch to Upload" : "Switch to URL"}
                        </button>
                      </div>
                      {profileImageMode === "url" ? <input type="url" value={editProfile.portraitImage || ""} onChange={(e) => setEditProfile({ ...editProfile, portraitImage: e.target.value })} className="w-full bg-black/50 border border-gray-800 p-3 rounded-lg focus:border-blue-500 focus:outline-none transition text-white" placeholder="https://..." /> : <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, (val) => setEditProfile({ ...editProfile, portraitImage: val }))} className="w-full bg-black/50 border border-gray-800 p-2 rounded-lg focus:outline-none file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:bg-blue-600 file:text-white hover:file:bg-blue-700 text-gray-400" />}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold tracking-wider text-gray-500 uppercase">Biography</label>
                    <textarea rows={3} value={editProfile.description || ""} onChange={(e) => setEditProfile({ ...editProfile, description: e.target.value })} className="w-full bg-black/50 border border-gray-800 p-3 rounded-lg focus:border-blue-500 focus:outline-none transition text-white resize-none"></textarea>
                  </div>

                  <div className="pt-4">
                    <button type="submit" className="w-full md:w-auto px-8 bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl transition shadow-lg">
                      Save Profile Changes
                    </button>
                  </div>
                </form>
              </section>
            )}

            {/* TAB: PROJECT EDITOR */}
            {adminTab === "project" && (
              <section className="bg-[#111114] border border-gray-800 p-6 md:p-10 rounded-2xl shadow-2xl relative overflow-hidden animate-fade-in-up">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-red-600"></div>
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-2xl font-bold text-white">{editingProjectId ? "Edit Project" : "Publish New Project"}</h2>
                  {editingProjectId && (
                    <button type="button" onClick={cancelEdit} className="text-sm bg-gray-800 text-gray-300 hover:text-white px-4 py-2 rounded-lg transition">
                      Cancel Edit
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveProject} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold tracking-wider text-gray-500 uppercase">Project Title</label>
                      <input type="text" value={formTitle} onChange={(e) => setFormTitle(e.target.value)} className="w-full bg-black/50 border border-gray-800 p-3 rounded-lg focus:border-orange-500 focus:outline-none transition text-white" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold tracking-wider text-gray-500 uppercase">Live URL</label>
                      <input type="url" value={formUrl} onChange={(e) => setFormUrl(e.target.value)} className="w-full bg-black/50 border border-gray-800 p-3 rounded-lg focus:border-orange-500 focus:outline-none transition text-white" placeholder="https://..." />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold tracking-wider text-gray-500 uppercase">Your Role</label>
                      <input type="text" value={formRole} onChange={(e) => setFormRole(e.target.value)} className="w-full bg-black/50 border border-gray-800 p-3 rounded-lg focus:border-orange-500 focus:outline-none transition text-white" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold tracking-wider text-gray-500 uppercase">Date</label>
                      <input type="text" value={formDate} onChange={(e) => setFormDate(e.target.value)} className="w-full bg-black/50 border border-gray-800 p-3 rounded-lg focus:border-orange-500 focus:outline-none transition text-white" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold tracking-wider text-gray-500 uppercase">Tags</label>
                      <input type="text" value={formTags} onChange={(e) => setFormTags(e.target.value)} className="w-full bg-black/50 border border-gray-800 p-3 rounded-lg focus:border-orange-500 focus:outline-none transition text-white" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-bold tracking-wider text-gray-500 uppercase">Project Cover Image</label>
                      <button type="button" onClick={() => setProjectImageMode(projectImageMode === "url" ? "upload" : "url")} className="text-xs text-orange-500 hover:text-orange-400">
                        {projectImageMode === "url" ? "Switch to Upload" : "Switch to URL"}
                      </button>
                    </div>
                    {projectImageMode === "url" ? <input type="url" value={formImage} onChange={(e) => setFormImage(e.target.value)} className="w-full bg-black/50 border border-gray-800 p-3 rounded-lg focus:border-orange-500 focus:outline-none transition text-white" placeholder="https://..." /> : <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, setFormImage)} className="w-full bg-black/50 border border-gray-800 p-2 rounded-lg focus:outline-none file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:bg-orange-500 file:text-white hover:file:bg-orange-600 text-gray-400" />}
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold tracking-wider text-gray-500 uppercase">Description</label>
                    <textarea rows={4} value={formDesc} onChange={(e) => setFormDesc(e.target.value)} className="w-full bg-black/50 border border-gray-800 p-3 rounded-lg focus:border-orange-500 focus:outline-none transition text-white resize-none"></textarea>
                  </div>

                  <div className="pt-4">
                    <button type="submit" className="w-full md:w-auto px-8 bg-orange-600 hover:bg-orange-500 text-white font-bold py-3 rounded-xl transition shadow-lg">
                      {editingProjectId ? "Update Project Data" : "Publish to Portfolio"}
                    </button>
                  </div>
                </form>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
