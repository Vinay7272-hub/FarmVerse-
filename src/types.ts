// FarmVerse AI - Type Definitions

export type Role =
  | "Super Admin"
  | "Agriculture Expert"
  | "Farmer"
  | "Farm Worker";

// Farm details
export interface Farm {
  id: string;
  name: string;
  location: string;
  crop: string;
  area: number;
  status: "Healthy" | "Warning" | "Critical";
}

// Crop details
export interface Crop {
  id: string;
  name: string;
  variety: string;
  sowingDate: string;
  stage: string;
  farm: string;
}

// User details
export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  location?: string;
}

// Soil details
export interface SoilData {
  id: string;
  farmId: string;
  ph: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  organicCarbon: number;
  healthScore: number;
  testedAt: string;
}

// Weather details
export interface WeatherData {
  temperature: number;
  humidity: number;
  rainfall: number;
  windSpeed: number;
  condition: string;
  location: string;
}

// Irrigation details
export interface Irrigation {
  id: string;
  farmId: string;
  method: "Drip" | "Sprinkler" | "Flood";
  status: "Active" | "Inactive";
  duration: number;
  lastWatered: string;
}

// Disease analysis details
export interface DiseaseAnalysis {
  id: string;
  cropName: string;
  diseaseName: string;
  confidence: number;
  treatment: string;
  createdAt: string;
  imageUrl?: string;
}

// Expert consultation
export interface Consultation {
  id: string;
  farmerName: string;
  expertName?: string;
  subject: string;
  message: string;
  status: "Pending" | "Approved" | "Completed";
  createdAt: string;
}

// Notification
export interface Notification {
  id: string;
  title: string;
  message: string;
  type: "Info" | "Warning" | "Success" | "Error";
  createdAt: string;
  read: boolean;
}
