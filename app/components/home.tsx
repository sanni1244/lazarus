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
  const [passwordInput, setPasswordInput] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);

  // Notice the new 'greeting' field
  const [profile, setProfile] = useState<Profile>({
    greeting: "👋 Hi I'm",
    name: "Alex Robert",
    title: "CREATIVE VISUAL",
    subtitle: "DESIGNER",
    description: "Lead the charge in advocating for our users' needs and desires through design.",
    phone: "(555)-123-4567",
    portraitImage: "",
  });
  const [isLoading, setIsLoading] = useState(true);

  // Form states for the Admin Project Workspace
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formUrl, setFormUrl] = useState("");
  const [formImage, setFormImage] = useState("");
  const [formRole, setFormRole] = useState("");
  const [formTags, setFormTags] = useState("");
  const [formDate, setFormDate] = useState("");

  // Form states for the Admin Profile Workspace
  const [editProfile, setEditProfile] = useState<Profile>(profile);

  // Load data from MongoDB APIs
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

  // Handle Admin Login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === "LAZARUS") {
      setIsAdmin(true);
      setPasswordInput("");
    } else {
      alert("Incorrect Key");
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
      } else {
        alert("Failed to save project.");
      }
    } catch (error) {
      console.error("Error saving project:", error);
    }
  };

  const startEditProject = (project: Project) => {
    setEditingProjectId(project.id);
    setFormTitle(project.title || "");
    setFormDesc(project.description || "");
    setFormUrl(project.url || "");
    setFormImage(project.image || "");
    setFormRole(project.role || "");
    setFormTags(project.tags || "");
    setFormDate(project.date || "");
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
    <div className="min-h-screen bg-[#0A0A0C] text-white font-sans selection:bg-orange-500 selection:text-white pb-24">
      {/* Top Bar / Secret Admin Login */}
      <header className="flex justify-between items-center p-6 border-b border-gray-800">
        <div className="text-2xl font-bold tracking-widest flex items-center gap-2">
          <span className="w-4 h-4 rounded-full bg-orange-500"></span>
          SIFT
        </div>

        {!isAdmin ? (
          <form onSubmit={handleLogin} className="flex gap-2">
            <input type="password" placeholder="Enter Key..." value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} className="bg-gray-900 border border-gray-700 text-sm px-3 py-1 rounded focus:outline-none focus:border-orange-500 transition" />
            <button type="submit" className="bg-gray-800 hover:bg-orange-600 text-xs px-4 py-1 rounded transition">
              Unlock
            </button>
          </form>
        ) : (
          <button onClick={handleLogout} className="bg-orange-500 hover:bg-orange-600 text-white text-xs px-4 py-2 rounded transition">
            Lock Admin Mode
          </button>
        )}
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        {/* Hero Section */}
        <section className="flex flex-col md:flex-row items-center justify-between mb-24">
          <div className="md:w-1/2 space-y-6">
            <p className="text-orange-500 text-lg flex items-center gap-2">
              {profile.greeting} {profile.name}
            </p>
            <h1 className="text-5xl md:text-7xl font-bold leading-tight">
              {profile.title} <br />
              <span className="font-serif italic font-light text-gray-300">{profile.subtitle}</span>
            </h1>
            <p className="text-gray-400 max-w-md">{profile.description}</p>
            <div className="flex items-center gap-6 pt-4">
              <button className="w-24 h-24 rounded-full bg-orange-500 flex items-center justify-center text-sm font-bold hover:scale-105 transition-transform shadow-[0_0_20px_rgba(255,107,0,0.4)]">LETS TALK</button>
              <div className="text-gray-300 flex items-center gap-2">
                <span className="w-8 h-8 rounded-full border border-gray-600 flex items-center justify-center text-orange-500">📞</span>
                {profile.phone}
              </div>
            </div>
          </div>
          <div className="md:w-1/2 flex justify-end relative mt-12 md:mt-0">
            <div className="absolute -top-10 -right-10 w-64 h-64 bg-orange-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
            <div className="absolute -bottom-10 right-20 w-64 h-64 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
            <div className="w-80 h-96 bg-gray-800 rounded-full border border-gray-700 flex items-center justify-center overflow-hidden z-10 relative">{profile.portraitImage ? <Image src={profile.portraitImage} alt="Portrait" fill className="object-cover" sizes="(max-width: 768px) 100vw, 320px" /> : <span className="text-gray-500 text-center px-4">Upload a portrait URL in Admin Mode</span>}</div>
          </div>
        </section>

        {/* Portfolio / Projects Display Section */}
        <section className="mb-24">
          <h2 className="text-sm tracking-[0.2em] text-orange-500 mb-2 uppercase">✽ My Completed Project</h2>
          <h3 className="text-3xl font-bold mb-10">
            LOOK AT MY PORTFOLIO & <br /> GIVE ME YOUR <span className="font-serif italic font-light text-gray-400">FEEDBACK</span>
          </h3>

          {isLoading ? (
            <div className="text-gray-500 italic p-10 border border-dashed border-gray-700 rounded-lg text-center animate-pulse">Loading portfolio data...</div>
          ) : projects.length === 0 ? (
            <div className="text-gray-500 italic p-10 border border-dashed border-gray-700 rounded-lg text-center">No projects uploaded yet.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {projects.map((project) => (
                <div key={project.id} className="group relative">
                  <div className="overflow-hidden rounded-xl bg-gray-900 border border-gray-800 h-[400px] relative flex flex-col">
                    <div className="relative h-2/3 overflow-hidden bg-gray-800">
                      <Image src={project.image || "https://via.placeholder.com/600x400?text=No+Image"} alt={project.title || "Project"} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                    <div className="p-6 bg-gray-900 flex-1 flex flex-col justify-between border-t border-gray-800">
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="text-xl font-bold">{project.title || "Untitled Project"}</h4>
                          {project.date && <span className="text-xs text-gray-500">{project.date}</span>}
                        </div>
                        {project.role && <p className="text-orange-500 text-xs font-bold mb-2 uppercase tracking-wide">{project.role}</p>}
                        <p className="text-gray-400 text-sm line-clamp-2 mb-3">{project.description || "No description provided."}</p>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-500 truncate max-w-[200px]">{project.tags}</span>
                        {project.url && (
                          <a href={project.url} target="_blank" rel="noreferrer" className="text-orange-500 text-sm font-bold flex items-center gap-1 hover:underline">
                            View Live ↗
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Admin Controls for Project */}
                  {isAdmin && (
                    <div className="absolute top-4 right-4 flex gap-2 z-20">
                      <button onClick={() => startEditProject(project)} className="bg-blue-600 text-white text-xs px-3 py-1 rounded shadow-lg hover:bg-blue-700 transition">
                        Edit
                      </button>
                      <button onClick={() => handleDeleteProject(project.id)} className="bg-red-600 text-white text-xs px-3 py-1 rounded shadow-lg hover:bg-red-700 transition">
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ADMIN PANELS */}
        {isAdmin && (
          <div className="space-y-12">
            {/* PROFILE EDITOR */}
            <section className="bg-gray-900 border border-gray-700 p-8 rounded-2xl shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-600"></div>
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <span className="text-blue-500">👤</span> Edit Personal Profile
              </h2>
              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm text-gray-400">Greeting Prefix</label>
                    <input type="text" value={editProfile.greeting || ""} onChange={(e) => setEditProfile({ ...editProfile, greeting: e.target.value })} className="w-full bg-[#0A0A0C] border border-gray-700 p-3 rounded focus:border-blue-500 focus:outline-none transition text-white" placeholder="👋 Hi I'm" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-gray-400">Full Name</label>
                    <input type="text" value={editProfile.name || ""} onChange={(e) => setEditProfile({ ...editProfile, name: e.target.value })} className="w-full bg-[#0A0A0C] border border-gray-700 p-3 rounded focus:border-blue-500 focus:outline-none transition text-white" placeholder="Alex Robert" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-gray-400">Main Title</label>
                    <input type="text" value={editProfile.title || ""} onChange={(e) => setEditProfile({ ...editProfile, title: e.target.value })} className="w-full bg-[#0A0A0C] border border-gray-700 p-3 rounded focus:border-blue-500 focus:outline-none transition text-white" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-gray-400">Subtitle / Italic</label>
                    <input type="text" value={editProfile.subtitle || ""} onChange={(e) => setEditProfile({ ...editProfile, subtitle: e.target.value })} className="w-full bg-[#0A0A0C] border border-gray-700 p-3 rounded focus:border-blue-500 focus:outline-none transition text-white" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm text-gray-400">Phone / Contact Info</label>
                    <input type="text" value={editProfile.phone || ""} onChange={(e) => setEditProfile({ ...editProfile, phone: e.target.value })} className="w-full bg-[#0A0A0C] border border-gray-700 p-3 rounded focus:border-blue-500 focus:outline-none transition text-white" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-gray-400">Portrait Image URL</label>
                    <input type="url" value={editProfile.portraitImage || ""} onChange={(e) => setEditProfile({ ...editProfile, portraitImage: e.target.value })} className="w-full bg-[#0A0A0C] border border-gray-700 p-3 rounded focus:border-blue-500 focus:outline-none transition text-white" placeholder="https://..." />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm text-gray-400">Short Biography / Intro</label>
                  <textarea rows={2} value={editProfile.description || ""} onChange={(e) => setEditProfile({ ...editProfile, description: e.target.value })} className="w-full bg-[#0A0A0C] border border-gray-700 p-3 rounded focus:border-blue-500 focus:outline-none transition text-white"></textarea>
                </div>

                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded transition">
                  Save Profile Changes
                </button>
              </form>
            </section>

            {/* PROJECT EDITOR */}
            <section className="bg-gray-900 border border-gray-700 p-8 rounded-2xl shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-purple-600"></div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold flex items-center gap-3">
                  <span className="text-orange-500">⚙️</span>
                  {editingProjectId ? "Edit Existing Project" : "Add New Project"}
                </h2>
                {editingProjectId && (
                  <button onClick={cancelEdit} className="text-sm text-gray-400 hover:text-white underline">
                    Cancel Edit
                  </button>
                )}
              </div>

              <form onSubmit={handleSaveProject} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm text-gray-400">Project Title</label>
                    <input type="text" value={formTitle} onChange={(e) => setFormTitle(e.target.value)} className="w-full bg-[#0A0A0C] border border-gray-700 p-3 rounded focus:border-orange-500 focus:outline-none transition text-white" placeholder="e.g., Drone Flight Simulation" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-gray-400">Live URL / Link</label>
                    <input type="url" value={formUrl} onChange={(e) => setFormUrl(e.target.value)} className="w-full bg-[#0A0A0C] border border-gray-700 p-3 rounded focus:border-orange-500 focus:outline-none transition text-white" placeholder="https://..." />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm text-gray-400">Your Role</label>
                    <input type="text" value={formRole} onChange={(e) => setFormRole(e.target.value)} className="w-full bg-[#0A0A0C] border border-gray-700 p-3 rounded focus:border-orange-500 focus:outline-none transition text-white" placeholder="e.g., Lead Developer" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-gray-400">Completion Date</label>
                    <input type="text" value={formDate} onChange={(e) => setFormDate(e.target.value)} className="w-full bg-[#0A0A0C] border border-gray-700 p-3 rounded focus:border-orange-500 focus:outline-none transition text-white" placeholder="e.g., Oct 2023" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-gray-400">Tags / Tech Stack</label>
                    <input type="text" value={formTags} onChange={(e) => setFormTags(e.target.value)} className="w-full bg-[#0A0A0C] border border-gray-700 p-3 rounded focus:border-orange-500 focus:outline-none transition text-white" placeholder="e.g., Next.js, Tailwind, Figma" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm text-gray-400">Image Source (URL)</label>
                  <input type="url" value={formImage} onChange={(e) => setFormImage(e.target.value)} className="w-full bg-[#0A0A0C] border border-gray-700 p-3 rounded focus:border-orange-500 focus:outline-none transition text-white" placeholder="https://images.unsplash.com/..." />
                </div>

                <div className="space-y-2">
                  <label className="text-sm text-gray-400">Description</label>
                  <textarea rows={4} value={formDesc} onChange={(e) => setFormDesc(e.target.value)} className="w-full bg-[#0A0A0C] border border-gray-700 p-3 rounded focus:border-orange-500 focus:outline-none transition text-white" placeholder="Describe the project..."></textarea>
                </div>

                <button type="submit" className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded transition">
                  {editingProjectId ? "Update Project" : "Publish New Project"}
                </button>
              </form>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
