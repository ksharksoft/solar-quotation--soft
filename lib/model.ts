export const STORAGE_KEY = "kshark_solar_v1";
export const CATS = ["Solar PV Module","Module Mounting Structure","Solar Inverter","DC Distribution System","Solar DC Cable","MC4 Connectors","AC Distribution System","AC Power Cable","AC Cable Lugs & Glands","Chemical Earthing Electrodes","Earthing Cable","Lightning Arrestor","Installation and Documentation"] as const;
export const MASTER_PRICE_TYPES = ["Manufacturer MRP","Distributor price","Marketplace selling price"] as const;
export const PANEL_BRANDS = ["TATA","Adani","UTL","Loom Solar","Luminous","Vikram Solar","Waaree"];
export const INVERTER_BRANDS = ["UTL","Luminous","Microtek","Polycab"];
export const CABLE_BRANDS = ["Polycab","Microtek","V-Guard"];
export type Material = { id:string; name:string; cat:string; spec:string; unit:string; price:number|string; gst:number; incl:boolean; active:boolean; mrp:number|string; mrpType:string; seller:string; url:string; verified:string; notes:string; updated:string; hist:{d:string;o:number|string;n:number|string}[]; options?:string[] };
export type Customer = {name:string;org:string;addr:string;district:string;phone:string;alt:string;gstin:string;attn:string;loc:string};
export type QuoteSnapshotLine = {key:string;description:string;specification:string;unit:string;quantity:number;rate:number;gst:number;gstInclusive:boolean;lineTotal:number;materialId:string|null};
export type Quote = { id:string; no:string; date:string; days:number; grandTotal?:number; status:"Draft"|"Sent"|"Accepted"|"Lost"; cust:Customer; cat:"Residential"|"Commercial"; cs:string; cc:string; pb:string[]; pw:number; ptech:string; pq:number|null; ib:string[]; icSel:string; icCustom:string; dcdbR:string;dcdbRT:string;dcdbC:string;dcdbT:string;acdbR:string;acdbRT:string;acdbC:string;acdbT:string; dcb:string[];dcs:string;dcu:string;acb:string[];acs:string;acu:string;opt:Record<string,number>; q:Record<string,number>;disc:number;supply:"intra"|"inter";brk:number;terms:string;scope:string; brandSelections?:Record<string,string>; cableLengths?:Record<string,number>; priceSnapshot?:QuoteSnapshotLine[]; };
export type Company = {name:string;addr:string;phone:string;gstin:string;email:string;logo:string;bank:string;terms:string;scope:string;days:number;prefix:string;seq:number};
export type AppData = {v:number;co:Company;prices:Material[];quotes:Quote[];lastBackup:number};
export const DEFAULT_COMPANY:Company = {name:"K. SHARK POWER TECHNOLOGIES",addr:"12/4, Railway Feeder Road, Tenkasi - 627 811",phone:"+91 7094488805",gstin:"33HHSPS7531A1Z3",email:"",logo:"",bank:"",terms:"50% Advance Payment.",scope:"Sanction Load Payment\nEB Name Correction or Change",days:7,prefix:"KSK-26-",seq:1225};
export const MASTER_ITEMS = [
 {key:"pv",name:"Solar PV Module",unit:"kW",basis:"Per kW",options:PANEL_BRANDS,defaultSpec:"Solar panel module"},
 {key:"structure",name:"Module Mounting Structure",unit:"kW",basis:"Per kW",options:["Hot-dip GI","Aluminium","Elevated structure"],defaultSpec:"Hot-dip GI / Aluminium rooftop structure"},
 {key:"inverter",name:"Solar Inverter",unit:"Unit",basis:"Per unit",options:INVERTER_BRANDS,defaultSpec:"On-grid inverter"},
 {key:"dcbox",name:"DC Distribution System",unit:"Unit",basis:"Per unit",options:["1 IN 1 OUT","2 IN 1 OUT","2 IN 2 OUT","4 IN 1 OUT","4 IN 2 OUT"],defaultSpec:"DCDB"},
 {key:"dccable",name:"Solar DC Cable",unit:"Metre",basis:"Per metre",options:CABLE_BRANDS,defaultSpec:"4 sq.mm UV-resistant"},
 {key:"mc4",name:"MC4 Connectors",unit:"Pair",basis:"Per unit / pair",options:["Male/Female pair"],defaultSpec:"Male/Female pairs"},
 {key:"acbox",name:"AC Distribution System",unit:"Unit",basis:"Per unit",options:["Single phase","Three phase","With changeover","Without changeover"],defaultSpec:"ACDB box with changeover"},
 {key:"accable",name:"AC Power Cable",unit:"Metre",basis:"Per metre",options:CABLE_BRANDS,defaultSpec:"1C × 4 sq.mm (Cu)"},
 {key:"lugs",name:"AC Cable Lugs & Glands",unit:"Unit",basis:"Per unit",options:["Heavy-duty terminations"],defaultSpec:"Heavy-duty terminations"},
 {key:"earthrod",name:"Chemical Earthing Electrodes",unit:"Unit",basis:"Per unit",options:["Copper bonded","GI"],defaultSpec:"Copper bonded"},
 {key:"earthcable",name:"Earthing Cable",unit:"Metre",basis:"Per metre",options:["Green 4 sq.mm","Green 6 sq.mm","Green 10 sq.mm"],defaultSpec:"4 sq.mm Green"},
 {key:"arrester",name:"Lightning Arrestor",unit:"Unit",basis:"Per unit",options:["ESE type","Conventional type"],defaultSpec:"ESE type"},
 {key:"install",name:"Installation and Documentation",unit:"kW",basis:"Per kW",options:["Installation & alignment","AC/DC cabling works","Testing & commissioning","Documentation"],defaultSpec:"Installation, cabling, testing and documentation"},
] as const;
export const RANGES = ["1–3 kW","3–5 kW","5–10 kW","10–15 kW","15–20 kW","20–30 kW","30–50 kW"];
export const RANGE_HI = [3,5,10,15,20,30,50];
export const INVERTER_CAPACITIES = [1,2,3,4,5,6,8,10,15,20,25,30];
export const PANEL_CAPACITIES = [1,2,3,4,5,6,7,8,9,10,15,20,25,30,50];
export const DCDB_CONFIGS = ["1 IN 1 OUT","2 IN 1 OUT","2 IN 2 OUT","4 IN 1 OUT","4 IN 2 OUT"];
export const ACDB_CONFIGS = ["Single phase","Three phase","With changeover","Without changeover"];
