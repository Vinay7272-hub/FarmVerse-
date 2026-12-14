import { useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";

import {
  Sprout,
  LayoutDashboard,
  Tractor,
  Leaf,
  FlaskConical,
  CloudSun,
  Droplets,
  ScanSearch,
  Users,
  BarChart3,
  Settings,
  Menu,
  Bell,
  Search,
  Plus,
  MapPin,
  ArrowUpRight,
  ThermometerSun,
  Wind,
  CloudRain,
  CheckCircle2,
  AlertTriangle,
  MessageCircle,
  ShieldCheck,
  LogOut,
  X,
  ChevronDown,
  Activity,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";

import { hasSupabaseConfig, supabase } from "./lib/supabase";
import type { Role, Farm, Crop } from "./types";

// MODULES
type Module =
  | "Overview"
  | "My Farms"
  | "Crop Management"
  | "Soil Health"
  | "Weather"
  | "Irrigation"
  | "AI Disease Check"
  | "Expert Consultation"
  | "Reports"
  | "User Management"
  | "Settings";

// SIDEBAR MENU
const menu = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "My Farms", icon: Tractor },
  { name: "Crop Management", icon: Leaf },
  { name: "Soil Health", icon: FlaskConical },
  { name: "Weather", icon: CloudSun },
  { name: "Irrigation", icon: Droplets },
  { name: "AI Disease Check", icon: ScanSearch },
  { name: "Expert Consultation", icon: Users },
  { name: "Reports", icon: BarChart3 },
  { name: "User Management", icon: ShieldCheck, admin: true },
  { name: "Settings", icon: Settings },
];

// SAMPLE FARM DATA
const initialFarms: Farm[] = [
  {
    id: "F-001",
    name: "Pomegranate Orchard",
    location: "Wadhegaon, Sangola",
    crop: "Pomegranate",
    area: 2.5,
    status: "Healthy",
  },
  {
    id: "F-002",
    name: "Grape Farm",
    location: "Sangola, Solapur",
    crop: "Grapes",
    area: 1.8,
    status: "Needs attention",
  },
  {
    id: "F-003",
    name: "Guava Plot",
    location: "Sangola, Solapur",
    crop: "Guava",
    area: 1.2,
    status: "Healthy",
  },
];

// SAMPLE CROP DATA
const initialCrops: Crop[] = [
  {
    id: "C-101",
    name: "Bhagwa Pomegranate",
    variety: "Bhagwa",
    sowingDate: "2026-07-10",
    stage: "Fruit development",
    farm: "Pomegranate Orchard",
  },
  {
    id: "C-102",
    name: "Thompson Seedless",
    variety: "Thompson",
    sowingDate: "2026-06-18",
    stage: "Flowering",
    farm: "Grape Farm",
  },
  {
    id: "C-103",
    name: "L-49 Guava",
    variety: "L-49",
    sowingDate: "2026-08-02",
    stage: "Vegetative",
    farm: "Guava Plot",
  },
];

// CHART DATA
const trend = [
  { day: "Mon", moisture: 42, temp: 29 },
  { day: "Tue", moisture: 48, temp: 31 },
  { day: "Wed", moisture: 45, temp: 30 },
  { day: "Thu", moisture: 56, temp: 28 },
  { day: "Fri", moisture: 51, temp: 32 },
  { day: "Sat", moisture: 62, temp: 29 },
  { day: "Sun", moisture: 58, temp: 28 },
];

const roleList: Role[] = [
  "Super Admin",
  "Agriculture Expert",
  "Farmer",
  "Farm Worker",
];

// MAIN APP
export default function App() {
  const [active, setActive] = useState<Module>("Overview");
  const [role, setRole] = useState<Role>("Super Admin");
  const [language, setLanguage] = useState("English");

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [farms, setFarms] = useState(initialFarms);
  const [crops, setCrops] = useState(initialCrops);

  const [modal, setModal] = useState<
    "farm" | "crop" | "message" | null
  >(null);

  const [farmName, setFarmName] = useState("");
  const [farmCrop, setFarmCrop] = useState("Pomegranate");
  const [farmArea, setFarmArea] = useState("1");
  const [farmLocation, setFarmLocation] = useState("");

  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");

  const [diseaseFile, setDiseaseFile] = useState<File | null>(null);
  const [diagnosis, setDiagnosis] = useState("");

  const [message, setMessage] = useState("");
  const [signedIn, setSignedIn] = useState(true);

  const visibleMenu = menu.filter(
    (item) => !item.admin || role === "Super Admin"
  );

  const filteredFarms = useMemo(() => {
    return farms.filter((farm) =>
      `${farm.name} ${farm.crop} ${farm.location}`
        .toLowerCase()
        .includes(query.toLowerCase())
    );
  }, [farms, query]);

  // NOTIFICATION
  function flash(text: string) {
    setNotice(text);

    window.setTimeout(() => {
      setNotice("");
    }, 3200);
  }

  // ADD FARM
  function addFarm(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!farmName.trim() || Number(farmArea) <= 0) {
      flash("Enter valid farm details.");
      return;
    }

    const newFarm: Farm = {
      id: `F-${String(Date.now()).slice(-5)}`,
      name: farmName,
      crop: farmCrop,
      area: Number(farmArea),
      location: farmLocation || "Location not set",
      status: "New",
    };

    setFarms((previous) => [...previous, newFarm]);

    setFarmName("");
    setFarmLocation("");
    setFarmArea("1");
    setModal(null);

    flash("Farm added successfully.");
  }

  // ADD CROP
  function addCrop(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const newCrop: Crop = {
      id: `C-${String(Date.now()).slice(-5)}`,
      name: farmCrop,
      variety: "Local variety",
      sowingDate: new Date().toISOString().slice(0, 10),
      stage: "Newly added",
      farm: farms[0]?.name || "My farm",
    };

    setCrops((previous) => [...previous, newCrop]);

    setModal(null);
    flash("Crop added successfully.");
  }

  // EXPERT CONSULTATION
  async function sendMessage(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!message.trim()) return;

    if (supabase) {
      const { error } = await supabase
        .from("consultation_messages")
        .insert({
          message,
          sender_role: role,
        });

      if (error) {
        flash(`Database error: ${error.message}`);
      } else {
        flash("Consultation message sent.");
      }
    } else {
      flash("Demo message submitted. Connect Supabase to save online.");
    }

    setMessage("");
    setModal(null);
  }

  // SIGN OUT
  async function signOut() {
    if (supabase) {
      await supabase.auth.signOut();
    }

    setSignedIn(false);
  }

  // DEMO DISEASE CHECK
  function runDemoDiagnosis() {
    if (!diseaseFile) {
      flash("Please choose a crop image first.");
      return;
    }

    setDiagnosis(
      "Image received. This demo cannot confirm a plant disease. Check leaf spots, spreading pattern and affected area, then consult an agriculture expert. Connect a verified plant-disease AI model to enable automated diagnosis."
    );
  }

  // LOGIN SCREEN
  if (!signedIn) {
    return (
      <div className="login-screen">
        <div className="login-card">
          <div className="logo large">
            <Sprout />
          </div>

          <h1>FarmVerse AI</h1>
          <p>Your smart farming ecosystem</p>

          <button
            className="primary full"
            onClick={() => setSignedIn(true)}
          >
            Continue to demo dashboard
          </button>

          <small>Demo mode · no account required</small>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">

      {/* SIDEBAR */}
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="brand">
          <div className="logo">
            <Sprout size={23} />
          </div>

          <div>
            <b>
              FarmVerse <span>AI</span>
            </b>
            <small>SMART FARMING ECOSYSTEM</small>
          </div>

          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X />
          </button>
        </div>

        <div className="workspace">
          <span className="avatar">FV</span>

          <div>
            <b>My Farm Workspace</b>
            <small>Solapur, Maharashtra</small>
          </div>

          <ChevronDown size={15} />
        </div>

        <p className="nav-label">WORKSPACE</p>

        <nav>
          {visibleMenu.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  active === item.name ? "selected" : ""
                }`}
                onClick={() => {
                  setActive(item.name as Module);
                  setSidebarOpen(false);
                }}
              >
                <Icon size={18} />
                <span>{item.name}</span>

                {item.name === "AI Disease Check" && (
                  <i className="new-tag">AI</i>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">
              <Sprout size={18} />
            </div>

            <b>Grow smarter, every day.</b>

            <p>
              Keep your farm data updated for better decisions.
            </p>

            <button
              onClick={() => setActive("Expert Consultation")}
            >
              Talk to an expert
              <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="profile">
            <div className="avatar user">VC</div>

            <div>
              <b>Farm Admin</b>
              <small>{role}</small>
            </div>

            <button title="Sign out" onClick={signOut}>
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN AREA */}
      <main className="main-area">
        <header className="topbar">
          <div className="top-left">
            <button
              className="menu-btn"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu />
            </button>

            <div className="breadcrumb">
              Workspace <span>/</span> <b>{active}</b>
            </div>
          </div>

          <div className="top-actions">
            <label className="searchbox">
              <Search size={16} />

              <input
                placeholder="Search farms, crops..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>

            <select
              className="language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option>English</option>
              <option>मराठी</option>
              <option>हिन्दी</option>
            </select>

            <button
              className="icon-btn notification"
              onClick={() => flash("You are all caught up.")}
            >
              <Bell size={18} />
            </button>

            <div className="top-user">VC</div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="content">
          {notice && (
            <div className="toast">
              <CheckCircle2 size={17} />
              {notice}

              <button onClick={() => setNotice("")}>
                <X size={15} />
              </button>
            </div>
          )}

          {active === "Overview" && (
            <Overview
              farms={farms}
              crops={crops}
              onNavigate={setActive}
            />
          )}

          {active === "My Farms" && (
            <section>
              <PageHeading
                eyebrow="FARM MANAGEMENT"
                title="My Farms"
                subtitle="Manage your farm locations, land area and crop details."
                action={
                  <button
                    className="primary"
                    onClick={() => setModal("farm")}
                  >
                    <Plus size={17} />
                    Add new farm
                  </button>
                }
              />

              <div className="stats-grid">
                <Stat
                  label="Total farms"
                  value={farms.length.toString()}
                  icon={Tractor}
                  tone="green"
                />

                <Stat
                  label="Total land area"
                  value={`${farms.reduce((s, f) => s + f.area, 0).toFixed(1)} ac`}
                  icon={MapPin}
                  tone="blue"
                />

                <Stat
                  label="Healthy farms"
                  value={farms.filter((f) => f.status === "Healthy").length.toString()}
                  icon={CheckCircle2}
                  tone="mint"
                />
              </div>

              <div className="panel">
                <div className="panel-head">
                  <div>
                    <h3>All farm locations</h3>
                    <p>Your registered farm plots</p>
                  </div>

                  <span className="count-pill">
                    {filteredFarms.length} farms
                  </span>
                </div>

                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>FARM NAME</th>
                        <th>LOCATION</th>
                        <th>PRIMARY CROP</th>
                        <th>AREA</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>

                    <tbody
