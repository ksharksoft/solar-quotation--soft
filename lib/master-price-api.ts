import type { Material } from "./model";

type ListResult = { data: Material[]; pagination: { page: number; limit: number; total: number; pages: number } };

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || "Master price API request failed");
  return body as T;
}

export const masterPriceApi = {
  list: (params: { search?: string; category?: string; active?: boolean; page?: number; limit?: number } = {}) => {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== "") q.set(key, String(value));
    });
    return request<ListResult>(`/api/master-prices?${q.toString()}`);
  },
  get: (id: string) => request<{ data: Material }>(`/api/master-prices/${id}`),
  create: (item: Partial<Material>) => request<{ data: Material }>("/api/master-prices", { method: "POST", body: JSON.stringify(toApi(item)) }),
  update: (id: string, item: Partial<Material>) => request<{ data: Material }>(`/api/master-prices/${id}`, { method: "PATCH", body: JSON.stringify(toApi(item)) }),
  remove: (id: string) => request<{ success: boolean; id: string }>(`/api/master-prices/${id}`, { method: "DELETE" }),
  categories: () => request<{ data: { name: string; count: number }[] }>("/api/master-prices/categories"),
  stats: () => request<{ data: { total: number; missingSellingPrice: number; missingMrp: number; unverifiedMrp: number; inactive: number } }>("/api/master-prices/stats"),
  history: (id: string) => request<{ data: { id: string; previousPrice: number | null; newPrice: number | null; changedAt: string; note: string }[] }>(`/api/master-prices/${id}/history`),
  bulk: (items: Partial<Material>[]) => request<{ data: { created: number; updated: number; received: number } }>("/api/master-prices/bulk", { method: "POST", body: JSON.stringify({ items: items.map(toApi) }) }),
};

function toApi(item: Partial<Material>) {
  return {
    name: item.name, category: item.cat, specification: item.spec, unit: item.unit,
    sellingPrice: item.price === "" ? null : item.price,
    gstPercent: item.gst, gstInclusive: item.incl, active: item.active,
    onlineMrp: item.mrp === "" ? null : item.mrp, mrpType: item.mrpType,
    seller: item.seller, sourceUrl: item.url, verifiedDate: item.verified || null, notes: item.notes, options: item.options ?? [],
  };
}
