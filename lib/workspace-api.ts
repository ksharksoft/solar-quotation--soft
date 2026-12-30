import type { Company, Quote, Material } from "./model";
async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...init?.headers }, cache: "no-store" });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || "Request failed");
  return body as T;
}
export const workspaceApi = {
  company: () => call<{ data: Company }>("/api/company-settings"),
  saveCompany: (data: Company) => call<{ data: Company }>("/api/company-settings", { method: "PUT", body: JSON.stringify(data) }),
  quotations: () => call<{ data: Quote[] }>("/api/quotations"),
  nextNumber: () => call<{ data: { quotationNo: string } }>("/api/quotations/next-number"),
  createQuotation: (q: Quote) => call<{ data: Quote }>("/api/quotations", { method: "POST", body: JSON.stringify(q) }),
  updateQuotation: (id: string, q: Quote) => call<{ data: Quote }>(`/api/quotations/${id}`, { method: "PATCH", body: JSON.stringify(q) }),
  updateStatus: (id: string, status: Quote["status"]) => call<{ data: Quote }>(`/api/quotations/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
  deleteQuotation: (id: string) => call<{ success: boolean }>(`/api/quotations/${id}`, { method: "DELETE" }),
  masterPrices: async () => {
    const first = await call<{ data: Material[]; pagination: { pages: number } }>("/api/master-prices?page=1&limit=100");
    const all = [...first.data];
    for (let page = 2; page <= first.pagination.pages; page++) {
      const next = await call<{ data: Material[] }>(`/api/master-prices?page=${page}&limit=100`);
      all.push(...next.data);
    }
    return all;
  },
};
