export const queryKeys = {
  auth: {
    all: ["auth"] as const,
    me: () => [...queryKeys.auth.all, "me"] as const,
    sessions: () => [...queryKeys.auth.all, "sessions"] as const,
  },
  admin: {
    all: ["admin"] as const,
    profile: () => [...queryKeys.admin.all, "profile"] as const,
    securityStatus: () => [...queryKeys.admin.all, "security-status"] as const,
    roles: (params?: Record<string, unknown>) =>
      [...queryKeys.admin.all, "roles", params ?? {}] as const,
    permissions: (params?: Record<string, unknown>) =>
      [...queryKeys.admin.all, "permissions", params ?? {}] as const,
    auditLogs: (params?: Record<string, unknown>) =>
      [...queryKeys.admin.all, "audit-logs", params ?? {}] as const,
    auditLogDetail: (id: string) =>
      [...queryKeys.admin.all, "audit-logs", "detail", id] as const,
    settings: () => [...queryKeys.admin.all, "settings"] as const,
    setting: (key: string) =>
      [...queryKeys.admin.all, "settings", key] as const,
    locales: () => [...queryKeys.admin.all, "locales"] as const,
    currencies: (params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.admin.all, "currencies", params] as const)
        : ([...queryKeys.admin.all, "currencies"] as const),
    countries: (params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.admin.all, "countries", params] as const)
        : ([...queryKeys.admin.all, "countries"] as const),
    countryRegions: (code: string, params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.admin.all, "countries", code, "regions", params] as const)
        : ([...queryKeys.admin.all, "countries", code, "regions"] as const),
    units: (params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.admin.all, "units", params] as const)
        : ([...queryKeys.admin.all, "units"] as const),
    documentTypes: (params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.admin.all, "document-types", params] as const)
        : ([...queryKeys.admin.all, "document-types"] as const),
    exchangeRates: (params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.admin.all, "exchange-rates", params] as const)
        : ([...queryKeys.admin.all, "exchange-rates"] as const),
    taxCategories: (params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.admin.all, "tax-categories", params] as const)
        : ([...queryKeys.admin.all, "tax-categories"] as const),
    taxJurisdictions: (params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.admin.all, "tax-jurisdictions", params] as const)
        : ([...queryKeys.admin.all, "tax-jurisdictions"] as const),
    taxRates: (params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.admin.all, "tax-rates", params] as const)
        : ([...queryKeys.admin.all, "tax-rates"] as const),
    companiesQueue: (params?: Record<string, unknown>) =>
      [...queryKeys.admin.all, "companies", params ?? {}] as const,
    sellersQueue: (params?: Record<string, unknown>) =>
      [...queryKeys.admin.all, "sellers", params ?? {}] as const,
    taxRegistrations: (params?: Record<string, unknown>) =>
      [...queryKeys.admin.all, "tax-registrations", params ?? {}] as const,
    categories: () => [...queryKeys.admin.all, "categories"] as const,
    categoryAttributes: (categoryId: string) =>
      [...queryKeys.admin.all, "categories", categoryId, "attributes"] as const,
    brands: (params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.admin.all, "brands", params] as const)
        : ([...queryKeys.admin.all, "brands"] as const),
    attributes: (params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.admin.all, "attributes", params] as const)
        : ([...queryKeys.admin.all, "attributes"] as const),
    attributeOptions: (attributeId: string, params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.admin.all, "attributes", attributeId, "options", params] as const)
        : ([...queryKeys.admin.all, "attributes", attributeId, "options"] as const),
    products: (params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.admin.all, "products", params] as const)
        : ([...queryKeys.admin.all, "products"] as const),
    productDetail: (id: string) =>
      [...queryKeys.admin.all, "products", "detail", id] as const,
    listings: (params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.admin.all, "listings", params] as const)
        : ([...queryKeys.admin.all, "listings"] as const),
    questions: (params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.admin.all, "questions", params] as const)
        : ([...queryKeys.admin.all, "questions"] as const),
    reviews: (params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.admin.all, "reviews", params] as const)
        : ([...queryKeys.admin.all, "reviews"] as const),
    carriers: (params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.admin.all, "carriers", params] as const)
        : ([...queryKeys.admin.all, "carriers"] as const),
    shippingZones: (params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.admin.all, "shipping-zones", params] as const)
        : ([...queryKeys.admin.all, "shipping-zones"] as const),
    shippingMethods: (params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.admin.all, "shipping-methods", params] as const)
        : ([...queryKeys.admin.all, "shipping-methods"] as const),
    shippingRates: (params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.admin.all, "shipping-rates", params] as const)
        : ([...queryKeys.admin.all, "shipping-rates"] as const),
    translations: (params?: Record<string, unknown>) =>
      [...queryKeys.admin.all, "translations", params ?? {}] as const,
    notificationTemplates: (params?: Record<string, unknown>) =>
      [...queryKeys.admin.all, "notification-templates", params ?? {}] as const,
  },
  users: {
    all: ["users"] as const,
    list: (params?: Record<string, unknown>) =>
      [...queryKeys.users.all, "list", params ?? {}] as const,
    detail: (id: string) => [...queryKeys.users.all, "detail", id] as const,
  },
  platformStaff: {
    all: ["platform-staff"] as const,
    list: (params?: Record<string, unknown>) =>
      [...queryKeys.platformStaff.all, "list", params ?? {}] as const,
    invitations: (params?: Record<string, unknown>) =>
      [...queryKeys.platformStaff.all, "invitations", params ?? {}] as const,
  },
  sellers: {
    all: ["sellers"] as const,
    list: (params?: Record<string, unknown>) =>
      [...queryKeys.sellers.all, "list", params ?? {}] as const,
    mine: () => [...queryKeys.sellers.all, "mine"] as const,
    detail: (id: string) => [...queryKeys.sellers.all, "detail", id] as const,
    verifications: (id: string) =>
      [...queryKeys.sellers.all, "verifications", id] as const,
    members: (id: string) =>
      [...queryKeys.sellers.all, "members", id] as const,
    invitations: (id: string) =>
      [...queryKeys.sellers.all, "invitations", id] as const,
    payoutMethods: (id: string) =>
      [...queryKeys.sellers.all, "payout-methods", id] as const,
    policies: (id: string) =>
      [...queryKeys.sellers.all, "policies", id] as const,
    taxRegistrations: (id: string) =>
      [...queryKeys.sellers.all, "tax-registrations", id] as const,
    warehouses: (id: string, params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.sellers.all, "warehouses", id, params] as const)
        : ([...queryKeys.sellers.all, "warehouses", id] as const),
    suppliers: (id: string, params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.sellers.all, "suppliers", id, params] as const)
        : ([...queryKeys.sellers.all, "suppliers", id] as const),
    products: (id: string, params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.sellers.all, "products", id, params] as const)
        : ([...queryKeys.sellers.all, "products", id] as const),
    productDetail: (id: string, productId: string) =>
      [...queryKeys.sellers.all, "products", id, "detail", productId] as const,
    productCatalogOptions: (id: string) =>
      [...queryKeys.sellers.all, "products", id, "catalog-options"] as const,
    listings: (id: string, params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.sellers.all, "listings", id, params] as const)
        : ([...queryKeys.sellers.all, "listings", id] as const),
    listingDetail: (id: string, listingId: string) =>
      [...queryKeys.sellers.all, "listings", id, "detail", listingId] as const,
    listingCatalogOptions: (id: string) =>
      [...queryKeys.sellers.all, "listings", id, "catalog-options"] as const,
    priceTiers: (id: string, variantId: string) =>
      [...queryKeys.sellers.all, "price-tiers", id, variantId] as const,
    pricingOptions: (id: string) =>
      [...queryKeys.sellers.all, "price-lists", id, "options"] as const,
    priceLists: (id: string, params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.sellers.all, "price-lists", id, params] as const)
        : ([...queryKeys.sellers.all, "price-lists", id] as const),
    priceListDetail: (id: string, listId: string) =>
      [...queryKeys.sellers.all, "price-lists", id, "detail", listId] as const,
    inventoryOptions: (id: string) =>
      [...queryKeys.sellers.all, "inventory", id, "options"] as const,
    inventory: (id: string, params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.sellers.all, "inventory", id, params] as const)
        : ([...queryKeys.sellers.all, "inventory", id] as const),
    supplierPos: (id: string, params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.sellers.all, "supplier-pos", id, params] as const)
        : ([...queryKeys.sellers.all, "supplier-pos", id] as const),
    goodsReceipts: (id: string, params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.sellers.all, "goods-receipts", id, params] as const)
        : ([...queryKeys.sellers.all, "goods-receipts", id] as const),
    stockMovements: (id: string, params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.sellers.all, "stock-movements", id, params] as const)
        : ([...queryKeys.sellers.all, "stock-movements", id] as const),
    shippingOptions: (id: string) =>
      [...queryKeys.sellers.all, "shipping-methods", id, "options"] as const,
    shippingMethods: (id: string, params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.sellers.all, "shipping-methods", id, params] as const)
        : ([...queryKeys.sellers.all, "shipping-methods", id] as const),
    promotionOptions: (id: string) =>
      [...queryKeys.sellers.all, "promotions", id, "options"] as const,
    promotions: (id: string, params?: Record<string, unknown>) =>
      params
        ? ([...queryKeys.sellers.all, "promotions", id, params] as const)
        : ([...queryKeys.sellers.all, "promotions", id] as const),
  },
  companies: {
    all: ["companies"] as const,
    list: (params?: Record<string, unknown>) =>
      [...queryKeys.companies.all, "list", params ?? {}] as const,
    me: () => [...queryKeys.companies.all, "me"] as const,
    detail: (id: string) => [...queryKeys.companies.all, "detail", id] as const,
  },
  documents: {
    all: ["documents"] as const,
    types: () => [...queryKeys.documents.all, "types"] as const,
    list: (params?: Record<string, unknown>) =>
      [...queryKeys.documents.all, "list", params ?? {}] as const,
    detail: (id: string) => [...queryKeys.documents.all, "detail", id] as const,
  },
} as const;
