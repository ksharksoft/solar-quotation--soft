"use client";
import { AppData } from "@/lib/model";
import { inr,cap,quoteLines,calculateQuote } from "@/lib/engine";
import { SectionCard } from "./SectionCard";
export function Dashboard({data,onNavigate,onCreate,onEdit}:{data:AppData;onNavigate:(t:any)=>void;onCreate:()=>void;onEdit:(id:string)=>void}){
 const rows=data.quotes.map(q=>({q,total:typeof q.grandTotal==="number"?q.grandTotal:calculateQuote(q,quoteLines(data,q)).grand}));
 const total=rows.reduce((a,b)=>a+b.total,0),accepted=rows.filter(x=>x.q.status==="Accepted").reduce((a,b)=>a+b.total,0);
 const recent=[...rows].sort((a,b)=>b.q.date.localeCompare(a.q.date)).slice(0,8);
 const residential=data.quotes.filter(q=>q.cat==="Residential").length,commercial=data.quotes.filter(q=>q.cat==="Commercial").length;
 return <><div className="page-title"><div><p className="eyebrow">WORKSPACE OVERVIEW</p><h1>Dashboard</h1><p className="muted">Quotation activity and business summary.</p></div><button className="primary" onClick={onCreate}>＋ Create quotation</button></div>
 <div className="stats"><div><b>{data.quotes.length}</b><span>Total quotations</span></div><div><b>{inr(total)}</b><span>Total quotation value</span></div><div><b>{inr(accepted)}</b><span>Accepted quotation value</span></div><div><b>{residential}</b><span>Residential quotations</span></div><div><b>{commercial}</b><span>Commercial quotations</span></div><div><b>{data.quotes.filter(q=>q.status==="Draft").length}</b><span>Draft quotations</span></div></div>
 <SectionCard title="Recent quotations · Latest 8" actions={<button className="text-button" onClick={()=>onNavigate("saved")}>View all →</button>}>
 {recent.length===0?<p className="empty">No quotations saved yet. Create your first quotation.</p>:<div className="table-wrap"><table><thead><tr><th>Quotation no.</th><th>Date</th><th>Customer</th><th>Category</th><th>Capacity</th><th>Status</th><th className="right">Grand total</th><th></th></tr></thead><tbody>{recent.map(({q,total})=><tr key={q.id}><td><b>{q.no}</b></td><td>{q.date}</td><td>{q.cust.name}<small>{q.cust.org}</small></td><td>{q.cat}</td><td>{cap(q)} kW</td><td>{q.status}</td><td className="right">{inr(total)}</td><td><button className="text-button" onClick={()=>onEdit(q.id)}>Open</button></td></tr>)}</tbody></table></div>}</SectionCard>
 <div className="dashboard-shortcuts"><button className="secondary" onClick={()=>onNavigate("master")}>Manage Master Price</button><button className="secondary" onClick={()=>onNavigate("settings")}>Company Settings</button><button className="secondary" onClick={()=>onNavigate("saved")}>All Saved Quotations</button></div>
 </>;
}
