import { apiRequest } from "@/lib/api/client";

export type ShippingMethodType = "courier" | "freight" | "pickup" | "digital";

export interface AdminCarrier {
  id: string;
  code: string;
  name: string;
  tracking_url_template: string | null;
  is_active: boolean;
  methods_count: number;
  created_at: string;
  updated_at: string;
}

export interface AdminShippingZoneArea {
  id: string;
  zone_id: string;
  country_code: string;
  region: string | null;
  created_at: string;
}

export interface AdminShippingZone {
  id: string;
  name: string;
  country_code: string | null;
  is_active: boolean;
  areas: AdminShippingZoneArea[];
  rates_count: number;
  created_at: string;
  updated_at: string;
}

export interface AdminShippingMethodCountry {
  shipping_method_id: string;
  country_code: string;
  is_active: boolean;
}

export interface AdminShippingMethod {
  id: string;
  carrier_id: string | null;
  carrier_name: string | null;
  name: string;
  type: ShippingMethodType;
  supports_cod: boolean;
  is_active: boolean;
  countries: AdminShippingMethodCountry[];
  rates_count: number;
  created_at: string;
  updated_at: string;
}

export interface AdminShippingRate {
  id: string;
  shipping_method_id: string;
  shipping_method_name: string;
  zone_id: string;
  zone_name: string;
  currency_code: string;
  base_fee: string;
  fee_per_kg: string;
  free_shipping_min_amount: string | null;
  min_days: number;
  max_days: number;
  created_at: string;
}

export interface ShippingPage<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface ShippingListParams {
  page?: number;
  page_size?: number;
  search?: string;
}

export const adminShippingApi = {
  listCarriers(params?: ShippingListParams) {
    return apiRequest<ShippingPage<AdminCarrier>>("/admin/carriers", {
      method: "GET",
      query: params as Record<string, string | number | boolean | undefined>,
    });
  },
  createCarrier(payload: {
    code: string;
    name: string;
    tracking_url_template?: string | null;
    is_active?: boolean;
  }) {
    return apiRequest<AdminCarrier>("/admin/carriers", {
      method: "POST",
      body: payload,
    });
  },
  updateCarrier(
    id: string,
    payload: {
      name?: string;
      tracking_url_template?: string | null;
      is_active?: boolean;
    },
  ) {
    return apiRequest<AdminCarrier>(`/admin/carriers/${id}`, {
      method: "PATCH",
      body: payload,
    });
  },
  deleteCarrier(id: string) {
    return apiRequest<{ message: string }>(`/admin/carriers/${id}`, {
      method: "DELETE",
    });
  },

  listZones(params?: ShippingListParams) {
    return apiRequest<ShippingPage<AdminShippingZone>>("/admin/shipping-zones", {
      method: "GET",
      query: params as Record<string, string | number | boolean | undefined>,
    });
  },
  createZone(payload: {
    name: string;
    country_code?: string | null;
    is_active?: boolean;
  }) {
    return apiRequest<AdminShippingZone>("/admin/shipping-zones", {
      method: "POST",
      body: payload,
    });
  },
  updateZone(
    id: string,
    payload: {
      name?: string;
      country_code?: string | null;
      is_active?: boolean;
    },
  ) {
    return apiRequest<AdminShippingZone>(`/admin/shipping-zones/${id}`, {
      method: "PATCH",
      body: payload,
    });
  },
  deleteZone(id: string) {
    return apiRequest<{ message: string }>(`/admin/shipping-zones/${id}`, {
      method: "DELETE",
    });
  },
  putZoneAreas(
    id: string,
    items: Array<{ country_code: string; region?: string | null }>,
  ) {
    return apiRequest<AdminShippingZoneArea[]>(
      `/admin/shipping-zones/${id}/areas`,
      { method: "PUT", body: { items } },
    );
  },

  listMethods(params?: ShippingListParams) {
    return apiRequest<ShippingPage<AdminShippingMethod>>(
      "/admin/shipping-methods",
      {
        method: "GET",
        query: params as Record<string, string | number | boolean | undefined>,
      },
    );
  },
  createMethod(payload: {
    carrier_id?: string | null;
    name: string;
    type?: ShippingMethodType;
    supports_cod?: boolean;
    is_active?: boolean;
  }) {
    return apiRequest<AdminShippingMethod>("/admin/shipping-methods", {
      method: "POST",
      body: payload,
    });
  },
  updateMethod(
    id: string,
    payload: {
      carrier_id?: string | null;
      name?: string;
      type?: ShippingMethodType;
      supports_cod?: boolean;
      is_active?: boolean;
    },
  ) {
    return apiRequest<AdminShippingMethod>(`/admin/shipping-methods/${id}`, {
      method: "PATCH",
      body: payload,
    });
  },
  deleteMethod(id: string) {
    return apiRequest<{ message: string }>(`/admin/shipping-methods/${id}`, {
      method: "DELETE",
    });
  },
  putMethodCountries(
    id: string,
    items: Array<{ country_code: string; is_active?: boolean }>,
  ) {
    return apiRequest<AdminShippingMethod>(
      `/admin/shipping-methods/${id}/countries`,
      { method: "PUT", body: { items } },
    );
  },

  listRates(
    params?: ShippingListParams & {
      shipping_method_id?: string;
      zone_id?: string;
    },
  ) {
    return apiRequest<ShippingPage<AdminShippingRate>>("/admin/shipping-rates", {
      method: "GET",
      query: params as Record<string, string | number | boolean | undefined>,
    });
  },
  createRate(payload: {
    shipping_method_id: string;
    zone_id: string;
    currency_code: string;
    base_fee: number;
    fee_per_kg?: number;
    free_shipping_min_amount?: number | null;
    min_days?: number;
    max_days?: number;
  }) {
    return apiRequest<AdminShippingRate>("/admin/shipping-rates", {
      method: "POST",
      body: payload,
    });
  },
  updateRate(
    id: string,
    payload: {
      currency_code?: string;
      base_fee?: number;
      fee_per_kg?: number;
      free_shipping_min_amount?: number | null;
      min_days?: number;
      max_days?: number;
    },
  ) {
    return apiRequest<AdminShippingRate>(`/admin/shipping-rates/${id}`, {
      method: "PATCH",
      body: payload,
    });
  },
  deleteRate(id: string) {
    return apiRequest<{ message: string }>(`/admin/shipping-rates/${id}`, {
      method: "DELETE",
    });
  },
};
