"use client";
import { useEffect, useState } from "react";
import { LayoutDashboard, FilePlus2, Files, SlidersHorizontal, Settings, Database, Sun } from "lucide-react";
import { AppData, DEFAULT_COMPANY } from "@/lib/model";
import { workspaceApi } from "@/lib/workspace-api";
import { Dashboard } from "./Dashboard";
import { MasterPriceSheet } from "./MasterPriceSheet";
import { QuotationEditor } from "./QuotationEditor";
import { SavedQuotations } from "./SavedQuotations";
import { CompanySettings } from "./CompanySettings";
import { BackupRestore } from "./BackupRestore";
type Tab="dashboard"|"new"|"saved"|"master"|"settings"|"backup";
const tabs:{id:Tab;label:string;icon:any}[]=[{id:"dashboard",label:"Dashboard",icon:LayoutDashboard},{id:"new",label:"New Quotation",icon:FilePlus2},{id:"saved",label:"Saved Quotations",icon:Files},{id:"master",label:"Master Price Sheet",icon:SlidersHorizontal},{id:"settings",label:"Company Settings",icon:Settings},{id:"backup",label:"Backup & Restore",icon:Database}];
export function AppShell(){
 const [data,setData]=useState<AppData|null>(null),[tab,setTab]=useState<Tab>("dashboard"),[activeQuote,setActiveQuote]=useState<string|null>(null),[loadError,setLoadError]=useState("");
 const refresh = async () => {
  const [companyResponse, pricesResponse, quotesResponse] =
    await Promise.all([
      workspaceApi.company(),
      workspaceApi.masterPrices(),
      workspaceApi.quotations()
    ]);

  const company = companyResponse?.data ?? {};

  const prices = Array.isArray(pricesResponse)
    ? pricesResponse
    : Array.isArray(pricesResponse?.data)
      ? pricesResponse.data
      : [];

  const quotes = Array.isArray(quotesResponse)
    ? quotesResponse
    : Array.isArray(quotesResponse?.data)
      ? quotesResponse.data
      : [];

  setData({
    v: 1,
    co: { ...DEFAULT_COMPANY, ...company },
    prices,
    quotes,
    lastBackup: 0
  });
};

useEffect(() => {
  refresh().catch(e =>
    setLoadError(
      e instanceof Error
        ? e.message
        : "Unable to connect to Neon"
    )
  );
}, []);
 if(!data)return <main className="loading">{loadError?<><b>Unable to load K-Shark workspace</b><p>{loadError}</p><button className="primary" onClick={()=>{setLoadError("");refresh().catch(e=>setLoadError(String(e)));}}>Retry connection</button></>:"Connecting to Neon database…"}</main>;
 const create=()=>{setActiveQuote(null);setTab("new")};
 const update=(fn:(d:AppData)=>AppData)=>setData(prev=>prev?fn(structuredClone(prev)):prev);
 const replaceQuote=(quote:any)=>update(d=>({...d,quotes:d.quotes.some(q=>q.id===quote.id)?d.quotes.map(q=>q.id===quote.id?quote:q):[quote,...d.quotes]}));
 return <div className="app-shell">
  <header className="topbar"><div className="brand-mark">{data.co.logo?<img src={data.co.logo} alt="Company logo"/>:<Sun size={21}/>}</div><div><strong>{data.co.name||"K-Shark Power Technologies"}</strong><small>On-Grid Solar Quotation Generator</small></div></header>
  <nav className="main-nav">{tabs.map(t=><button key={t.id} className={tab===t.id?"active":""} onClick={()=>setTab(t.id)}><t.icon size={17}/><span>{t.label}</span></button>)}</nav>
  <main className="page-wrap">
   {tab==="dashboard"&&<Dashboard data={data} onNavigate={setTab} onCreate={create} onEdit={id=>{setActiveQuote(id);setTab("new")}}/>}
   {tab==="master"&&<MasterPriceSheet data={data} onChange={setData}/>}
   {tab==="new"&&<QuotationEditor data={data} onChange={setData} quoteId={activeQuote} onSaved={quote=>{replaceQuote(quote);setTab("saved")}}/>}
   {tab==="saved"&&<SavedQuotations data={data} onChange={setData} onEdit={id=>{setActiveQuote(id);setTab("new")}} onRefresh={refresh}/>}
   {tab==="settings"&&<CompanySettings data={data} onChange={setData}/>}
   {tab==="backup"&&<BackupRestore data={data} onChange={setData}/>}
  </main>
 </div>;
}
