"use client";
import { useState } from "react";
import { AppData } from "@/lib/model";
import { Field } from "./Field";
import { SectionCard } from "./SectionCard";
import { workspaceApi } from "@/lib/workspace-api";
export function CompanySettings({data,onChange}:{data:AppData;onChange:(d:AppData)=>void}){
 const [saving,setSaving]=useState(false);
 const set=(k:string,v:any)=>onChange({...data,co:{...data.co,[k]:v}});
 const uploadLogo=(file?:File)=>{
  if(!file)return;
  if(!file.type.startsWith("image/"))return alert("Please select an image file.");
  if(file.size>2*1024*1024)return alert("Please choose a logo smaller than 2 MB.");
  const reader=new FileReader();reader.onload=()=>set("logo",String(reader.result||""));reader.onerror=()=>alert("Unable to read the logo file.");reader.readAsDataURL(file);
 };
 const save=async()=>{setSaving(true);try{const result=await workspaceApi.saveCompany(data.co);onChange({...data,co:{...data.co,...result.data}});alert("Company settings saved to Neon successfully.")}catch(e){alert(e instanceof Error?e.message:"Unable to save company settings")}finally{setSaving(false)}};
 return <><div className="page-title"><div><p className="eyebrow">BUSINESS PROFILE</p><h1>Company Settings</h1><p className="muted">These details and your logo appear in the quotation header.</p></div><button className="primary" disabled={saving} onClick={save}>{saving?"Saving…":"Save company settings"}</button></div>
 <SectionCard title="Company logo"><div className="logo-settings"><div className="logo-preview">{data.co.logo?<img src={data.co.logo} alt="Company logo preview"/>:<span>Logo preview</span>}</div><div className="logo-actions"><label className="field"><span>Upload company logo (PNG, JPG or WEBP; max 2 MB)</span><input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={e=>uploadLogo(e.target.files?.[0])}/></label><button className="text-button danger-text" type="button" onClick={()=>set("logo","")}>Remove logo</button><p className="muted">Use a clear logo with a transparent or white background for best results.</p></div></div></SectionCard>
 <SectionCard title="Company details"><div className="form-grid"><Field label="Company name" value={data.co.name} onChange={e=>set("name",e.target.value)}/><Field label="Contact numbers" value={data.co.phone} onChange={e=>set("phone",e.target.value)}/><div className="wide"><Field label="Company address" value={data.co.addr} onChange={e=>set("addr",e.target.value)}/></div><Field label="Email" type="email" value={data.co.email} onChange={e=>set("email",e.target.value)}/><Field label="GSTIN" value={data.co.gstin} onChange={e=>set("gstin",e.target.value)}/><Field label="Default validity (days)" type="number" value={data.co.days} onChange={e=>set("days",+e.target.value)}/><Field label="Quotation number prefix" value={data.co.prefix} onChange={e=>set("prefix",e.target.value)}/><label className="field wide"><span>Bank details</span><textarea rows={2} value={data.co.bank} onChange={e=>set("bank",e.target.value)}/></label><label className="field wide"><span>Default terms and conditions</span><textarea rows={3} value={data.co.terms} onChange={e=>set("terms",e.target.value)}/></label><label className="field wide"><span>Default customer scope</span><textarea rows={3} value={data.co.scope} onChange={e=>set("scope",e.target.value)}/></label></div></SectionCard>
 <div className="settings-footer"><button className="primary" disabled={saving} onClick={save}>{saving?"Saving…":"Save company settings"}</button></div></>;
}
