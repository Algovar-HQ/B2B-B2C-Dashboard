import { apiRequest } from "@/lib/api/client";

export interface AdminCurrency {
  code: string;
  name: string;
  symbol: string;
  minor_unit: number;
  is_base: boolean;
  is_active: boolean;
  created_at: string;
}

export interface AdminCountry {
  code: string;
  name: string;
  default_currency_code: string;
  default_locale: string;
  phone_code: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type RegionKind =
  | "state"
  | "province"
  | "region"
  | "county"
  | "district"
  | "emirate"
  | "other";

export interface AdminCountryRegion {
  id: string;
  country_code: string;
  code: string;
  name: string;
  kind: RegionKind;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminUnit {
  code: string;
  name: string;
  allows_fraction: boolean;
  created_at: string;
}

export type DocumentAppliesTo = "seller" | "company" | "user" | "all";

export interface AdminDocumentType {
  code: string;
  name: string;
  applies_to: DocumentAppliesTo;
  country_code: string | null;
  is_required: boolean;
  has_expiry: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export const adminReferenceApi = {
  listCurrencies(): Promise<AdminCurrency[]> {
    return apiRequest<AdminCurrency[]>("/admin/currencies", { method: "GET" });
  },
  createCurrency(payload: {
    code: string;
    name: string;
    symbol: string;
    minor_unit: number;
    is_base?: boolean;
    is_active?: boolean;
  }): Promise<AdminCurrency> {
    return apiRequest<AdminCurrency>("/admin/currencies", {
      method: "POST",
      body: payload,
    });
  },
  updateCurrency(
    code: string,
    payload: {
      name?: string;
      symbol?: string;
      minor_unit?: number;
      is_base?: boolean;
      is_active?: boolean;
    },
  ): Promise<AdminCurrency> {
    return apiRequest<AdminCurrency>(`/admin/currencies/${code}`, {
      method: "PATCH",
      body: payload,
    });
  },
  deleteCurrency(code: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(`/admin/currencies/${code}`, {
      method: "DELETE",
    });
  },

  listCountries(): Promise<AdminCountry[]> {
    return apiRequest<AdminCountry[]>("/admin/countries", { method: "GET" });
  },
  createCountry(payload: {
    code: string;
    name: string;
    default_currency_code: string;
    default_locale: string;
    phone_code?: string | null;
    is_active?: boolean;
  }): Promise<AdminCountry> {
    return apiRequest<AdminCountry>("/admin/countries", {
      method: "POST",
      body: payload,
    });
  },
  updateCountry(
    code: string,
    payload: {
      name?: string;
      default_currency_code?: string;
      default_locale?: string;
      phone_code?: string | null;
      is_active?: boolean;
    },
  ): Promise<AdminCountry> {
    return apiRequest<AdminCountry>(`/admin/countries/${code}`, {
      method: "PATCH",
      body: payload,
    });
  },
  deleteCountry(code: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(`/admin/countries/${code}`, {
      method: "DELETE",
    });
  },

  listCountryRegions(countryCode: string): Promise<AdminCountryRegion[]> {
    return apiRequest<AdminCountryRegion[]>(
      `/admin/countries/${countryCode}/regions`,
      { method: "GET" },
    );
  },
  createCountryRegion(
    countryCode: string,
    payload: { code: string; name: string; kind: RegionKind; is_active?: boolean },
  ): Promise<AdminCountryRegion> {
    return apiRequest<AdminCountryRegion>(
      `/admin/countries/${countryCode}/regions`,
      { method: "POST", body: payload },
    );
  },
  updateCountryRegion(
    countryCode: string,
    regionId: string,
    payload: {
      code?: string;
      name?: string;
      kind?: RegionKind;
      is_active?: boolean;
    },
  ): Promise<AdminCountryRegion> {
    return apiRequest<AdminCountryRegion>(
      `/admin/countries/${countryCode}/regions/${regionId}`,
      { method: "PATCH", body: payload },
    );
  },
  deleteCountryRegion(
    countryCode: string,
    regionId: string,
  ): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(
      `/admin/countries/${countryCode}/regions/${regionId}`,
      { method: "DELETE" },
    );
  },

  listUnits(): Promise<AdminUnit[]> {
    return apiRequest<AdminUnit[]>("/admin/units", { method: "GET" });
  },
  createUnit(payload: {
    code: string;
    name: string;
    allows_fraction?: boolean;
  }): Promise<AdminUnit> {
    return apiRequest<AdminUnit>("/admin/units", {
      method: "POST",
      body: payload,
    });
  },
  updateUnit(
    code: string,
    payload: { name?: string; allows_fraction?: boolean },
  ): Promise<AdminUnit> {
    return apiRequest<AdminUnit>(`/admin/units/${code}`, {
      method: "PATCH",
      body: payload,
    });
  },
  deleteUnit(code: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(`/admin/units/${code}`, {
      method: "DELETE",
    });
  },

  listDocumentTypes(): Promise<AdminDocumentType[]> {
    return apiRequest<AdminDocumentType[]>("/admin/document-types", {
      method: "GET",
    });
  },
  createDocumentType(payload: {
    code: string;
    name: string;
    applies_to: DocumentAppliesTo;
    country_code?: string | null;
    is_required?: boolean;
    has_expiry?: boolean;
    is_active?: boolean;
  }): Promise<AdminDocumentType> {
    return apiRequest<AdminDocumentType>("/admin/document-types", {
      method: "POST",
      body: payload,
    });
  },
  updateDocumentType(
    code: string,
    payload: {
      name?: string;
      applies_to?: DocumentAppliesTo;
      country_code?: string | null;
      is_required?: boolean;
      has_expiry?: boolean;
      is_active?: boolean;
    },
  ): Promise<AdminDocumentType> {
    return apiRequest<AdminDocumentType>(`/admin/document-types/${code}`, {
      method: "PATCH",
      body: payload,
    });
  },
  deleteDocumentType(code: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(`/admin/document-types/${code}`, {
      method: "DELETE",
    });
  },
};
