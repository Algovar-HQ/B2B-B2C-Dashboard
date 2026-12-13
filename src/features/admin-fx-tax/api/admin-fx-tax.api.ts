import { apiRequest } from "@/lib/api/client";

export interface AdminExchangeRate {
  id: string;
  base_currency_code: string;
  quote_currency_code: string;
  rate: string;
  effective_at: string;
  source: string | null;
  created_at: string;
}

export interface AdminTaxCategory {
  id: string;
  code: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface AdminTaxJurisdiction {
  id: string;
  country_code: string;
  region_id: string | null;
  code: string;
  name: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type TaxType =
  | "VAT"
  | "GST"
  | "SALES_TAX"
  | "WITHHOLDING"
  | "CUSTOMS"
  | "OTHER";

export interface AdminTaxRate {
  id: string;
  tax_category_id: string;
  tax_category_code: string;
  country_code: string;
  jurisdiction_id: string;
  jurisdiction_code: string;
  tax_type: TaxType;
  rate: string;
  is_inclusive: boolean;
  reverse_charge: boolean;
  valid_from: string;
  valid_to: string | null;
  is_active: boolean;
  created_at: string;
}

export interface FxTaxListParams {
  page?: number;
  page_size?: number;
  search?: string;
}

export interface FxTaxPage<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export const adminFxTaxApi = {
  listExchangeRates(params?: {
    base_currency_code?: string;
    quote_currency_code?: string;
    page?: number;
    page_size?: number;
    search?: string;
  }): Promise<FxTaxPage<AdminExchangeRate>> {
    return apiRequest<FxTaxPage<AdminExchangeRate>>("/admin/exchange-rates", {
      method: "GET",
      query: params as Record<string, string | number | boolean | undefined>,
    });
  },
  createExchangeRate(payload: {
    base_currency_code: string;
    quote_currency_code: string;
    rate: number;
    effective_at?: string;
    source?: string | null;
  }): Promise<AdminExchangeRate> {
    return apiRequest<AdminExchangeRate>("/admin/exchange-rates", {
      method: "POST",
      body: payload,
    });
  },
  updateExchangeRate(
    id: string,
    payload: { rate?: number; effective_at?: string; source?: string | null },
  ): Promise<AdminExchangeRate> {
    return apiRequest<AdminExchangeRate>(`/admin/exchange-rates/${id}`, {
      method: "PATCH",
      body: payload,
    });
  },
  deleteExchangeRate(id: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(`/admin/exchange-rates/${id}`, {
      method: "DELETE",
    });
  },

  listTaxCategories(params?: FxTaxListParams): Promise<FxTaxPage<AdminTaxCategory>> {
    return apiRequest<FxTaxPage<AdminTaxCategory>>("/admin/tax-categories", {
      method: "GET",
      query: params as Record<string, string | number | boolean | undefined>,
    });
  },
  createTaxCategory(payload: {
    code: string;
    name: string;
  }): Promise<AdminTaxCategory> {
    return apiRequest<AdminTaxCategory>("/admin/tax-categories", {
      method: "POST",
      body: payload,
    });
  },
  updateTaxCategory(
    id: string,
    payload: { name: string },
  ): Promise<AdminTaxCategory> {
    return apiRequest<AdminTaxCategory>(`/admin/tax-categories/${id}`, {
      method: "PATCH",
      body: payload,
    });
  },
  deleteTaxCategory(id: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(`/admin/tax-categories/${id}`, {
      method: "DELETE",
    });
  },

  listTaxJurisdictions(params?: FxTaxListParams): Promise<FxTaxPage<AdminTaxJurisdiction>> {
    return apiRequest<FxTaxPage<AdminTaxJurisdiction>>("/admin/tax-jurisdictions", {
      method: "GET",
      query: params as Record<string, string | number | boolean | undefined>,
    });
  },
  createTaxJurisdiction(payload: {
    country_code: string;
    region_id?: string | null;
    code: string;
    name: string;
    is_active?: boolean;
  }): Promise<AdminTaxJurisdiction> {
    return apiRequest<AdminTaxJurisdiction>("/admin/tax-jurisdictions", {
      method: "POST",
      body: payload,
    });
  },
  updateTaxJurisdiction(
    id: string,
    payload: {
      region_id?: string | null;
      name?: string;
      is_active?: boolean;
    },
  ): Promise<AdminTaxJurisdiction> {
    return apiRequest<AdminTaxJurisdiction>(`/admin/tax-jurisdictions/${id}`, {
      method: "PATCH",
      body: payload,
    });
  },
  deleteTaxJurisdiction(id: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(`/admin/tax-jurisdictions/${id}`, {
      method: "DELETE",
    });
  },

  listTaxRates(params?: FxTaxListParams): Promise<FxTaxPage<AdminTaxRate>> {
    return apiRequest<FxTaxPage<AdminTaxRate>>("/admin/tax-rates", {
      method: "GET",
      query: params as Record<string, string | number | boolean | undefined>,
    });
  },
  createTaxRate(payload: {
    tax_category_id: string;
    jurisdiction_id: string;
    tax_type: TaxType;
    rate: number;
    is_inclusive?: boolean;
    reverse_charge?: boolean;
    valid_from: string;
    valid_to?: string | null;
    is_active?: boolean;
  }): Promise<AdminTaxRate> {
    return apiRequest<AdminTaxRate>("/admin/tax-rates", {
      method: "POST",
      body: payload,
    });
  },
  updateTaxRate(
    id: string,
    payload: {
      tax_type?: TaxType;
      rate?: number;
      is_inclusive?: boolean;
      reverse_charge?: boolean;
      valid_from?: string;
      valid_to?: string | null;
      is_active?: boolean;
    },
  ): Promise<AdminTaxRate> {
    return apiRequest<AdminTaxRate>(`/admin/tax-rates/${id}`, {
      method: "PATCH",
      body: payload,
    });
  },
  deleteTaxRate(id: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(`/admin/tax-rates/${id}`, {
      method: "DELETE",
    });
  },
};
