"use client";
import { AppData, STORAGE_KEY } from "./model";
import { createFreshData, migrateData } from "./engine";
export function loadData():AppData { try { const raw=localStorage.getItem(STORAGE_KEY); if(raw){const d=JSON.parse(raw);if(d?.prices&&d?.co)return migrateData(d);} } catch {} return createFreshData(); }
export function persistData(data:AppData) { try { localStorage.setItem(STORAGE_KEY,JSON.stringify(data)); return true; } catch { return false; } }
