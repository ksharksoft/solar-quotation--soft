import { AppData, Quote, Material, MASTER_ITEMS } from "./model";
export const uid=()=>Math.random().toString(36).slice(2,10);
export const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
export const norm=(s:unknown)=>String(s??"").trim().toLowerCase();
export const round2=(n:number)=>Math.round(n*100)/100;
export const inr=(n:number)=>"₹ "+(+n).toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2});
export const cap=(q:Quote)=>q.cs==="custom"?(+q.cc||0):+q.cs;
export const autoPanelQty=(q:Quote)=>+q.pw>0&&cap(q)>0?Math.ceil(cap(q)*1000/+q.pw):0;
export const panelQty=(q:Quote)=>q.pq!==null&&q.pq!==undefined?+q.pq:autoPanelQty(q);
export const suggestedInverter=(c:number)=>[1,2,3,4,5,6,8,10,15,20,25,30].find(x=>x>=c)||c;
export const inverterCapacity=(q:Quote)=>q.icSel==="auto"?suggestedInverter(cap(q)):q.icSel==="custom"?+q.icCustom||0:+q.icSel;
export type QuoteLine={key:string;description:string;specification:string;unit:string;defaultQty:number;quantity:number;material?:Material};
export function quoteLines(data:AppData,q:Quote):QuoteLine[]{
 const kw=cap(q), panels=panelQty(q), brands=q.brandSelections||{}; const lengths=q.cableLengths||{};
 const qty:Record<string,number>={pv:kw,structure:kw,inverter:1,dcbox:1,dccable:lengths.dccable??Math.max(15,15+5*kw),mc4:Math.max(1,panels),acbox:1,accable:lengths.accable??Math.max(10,10+3*kw),lugs:4,earthrod:3,earthcable:lengths.earthcable??Math.max(10,10+2*kw),arrester:1,install:kw};
 return MASTER_ITEMS.map(item=>{const material=data.prices.find(p=>p.active&&p.name===item.name);const choices=material?.options?.length?material.options:item.options;const selected=brands[item.key]||choices[0]||item.defaultSpec;const spec=choices.length===1?item.defaultSpec:selected;return {key:item.key,description:item.name,specification:spec,unit:item.unit,defaultQty:qty[item.key],quantity:q.q?.[item.key]??qty[item.key],material};});
}
export function calculateQuote(q:Quote,lines:QuoteLine[]){
 const snapshot=q.priceSnapshot;let gross=0,base=0,taxTotal=0,listed=0;const missing:QuoteLine[]=[];
 const rows=lines.map(line=>{const snap=snapshot?.find(x=>x.key===line.key);const price=snap? snap.rate:line.material?.price;const gst=snap?snap.gst:(line.material?.gst??18);const incl=snap?snap.gstInclusive:(line.material?.incl??true);const ok=price!==undefined&&price!==""&&Number.isFinite(+price)&&+price>0;if(!ok)missing.push(line);const rate=ok?+price!:0;const total=line.quantity*rate;const b=ok?(incl?total/(1+gst/100):total):0;const t=ok?(incl?total-b:total*gst/100):0;gross+=b+t;base+=b;taxTotal+=t;listed+=total;return {rate,total,ok};});
 const discount=Math.min(Math.max(+q.disc||0,0),gross),factor=gross?discount/gross:0,tax=round2(taxTotal*(1-factor));return {rows,missing,listed:round2(listed),discount:round2(discount),taxable:round2(base*(1-factor)),tax,grand:round2(gross-discount)};
}
export function snapshotQuote(q:Quote,lines:QuoteLine[],previous:Quote["priceSnapshot"]=[]){return lines.map(line=>{const p=line.material,old=previous?.find(x=>x.key===line.key);const rate=old?old.rate:(p&&p.price!==""?+p.price:0);return {key:line.key,description:line.description,specification:line.specification,unit:line.unit,quantity:line.quantity,rate,gst:old?.gst??p?.gst??18,gstInclusive:old?.gstInclusive??p?.incl??true,lineTotal:round2(line.quantity*rate),materialId:old?.materialId??p?.id??null};});}
export function makeNewQuote(data:AppData):Quote{const c=data.co;return {id:uid(),no:"",date:today(),days:c.days,status:"Draft",cust:{name:"",org:"",addr:"",district:"",phone:"",alt:"",gstin:"",attn:"",loc:""},cat:"Residential",cs:"2",cc:"",pb:[],pw:540,ptech:"Mono PERC",pq:null,ib:[],icSel:"auto",icCustom:"",dcdbR:"auto",dcdbRT:"",dcdbC:"1 IN 1 OUT",dcdbT:"",acdbR:"auto",acdbRT:"",acdbC:"With changeover",acdbT:"",dcb:[],dcs:"4 sq.mm",dcu:"Lot",acb:[],acs:"1C × 4 sq.mm",acu:"Lot",opt:{},q:{},disc:0,supply:"intra",brk:0,terms:c.terms,scope:c.scope,brandSelections:{},cableLengths:{dccable:20,accable:16,earthcable:14}};}
export function createFreshData():AppData{return {v:2,co:{name:"K. SHARK POWER TECHNOLOGIES",addr:"12/4, Railway Feeder Road, Tenkasi - 627 811",phone:"+91 7094488805",gstin:"33HHSPS7531A1Z3",email:"",logo:"",bank:"",terms:"50% Advance Payment.",scope:"Sanction Load Payment\nEB Name Correction or Change",days:7,prefix:"KSK-26-",seq:1225},prices:[],quotes:[],lastBackup:0};}
export function migrateData(d:AppData):AppData{return d;}
