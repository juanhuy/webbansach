// src/lib/api.js
import axios from "axios";

const baseURL =
  (import.meta.env?.VITE_BACKEND_URL || "http://localhost:3000").replace(/\/+$/, "");

export const api = axios.create({
  baseURL,            // → http://localhost:3000
  withCredentials: true,
});

// token helpers
let _token = null;
export function setAuthToken(token){ _token = token || null; try{ token ? localStorage.setItem("token", token) : localStorage.removeItem("token"); }catch{} }
export function getAuthToken(){ if (_token) return _token; try{ const t = localStorage.getItem("token"); if (t) _token=t; return _token; }catch{ return null; } }
export function clearAuthToken(){ _token=null; try{ localStorage.removeItem("token"); }catch{} }

// auto-attach Bearer
api.interceptors.request.use((config)=>{
  const t = getAuthToken();
  if (t) {
    config.headers = config.headers || {};
    if (!config.headers.Authorization) config.headers.Authorization = `Bearer ${t}`;
  }
  return config;
});
