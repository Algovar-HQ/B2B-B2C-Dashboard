import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api/client";
import { queryKeys } from "@/lib/api/query-keys";

export interface InventoryLevelDto {
  id: string;
  seller_id: string;
  warehouse_id: string;
  warehouse_name: string;
  warehouse_code: string;
  listing_variant_id: string;
  sku: string;
  product_name: string;
  variant_name: string;
  unit_code: string;
  on_hand: string;
  reserved: string;
  available: string;
  reorder_point: string | null;
  is_low_stock: boolean;
  updated_at: string;
}

export interface PaginatedInventoryDto {
  data: InventoryLevelDto[];
  meta: { page: number; limit: number; total: number; total_pages: number };
}

export interface SupplierPoItemDto {
  id: string;
  listing_variant_id: string;
  sku: string;
  product_name: string;
  variant_name: string;
  unit_code: string;
  currency_code: string;
  quantity: string;
  received_accepted_qty: string;
  unit_cost: string;
  line_total: string;
}

export interface SupplierPoDto {
  id: string;
  seller_id: string;
  po_number: string;
  status: "draft" | "ordered" | "partially_received" | "received" | "cancelled";
  supplier_id: string;
  supplier_name: string;
  warehouse_id: string;
  warehouse_name: string;
  currency_code: string;
  total: string;
  base_currency_code: string;
  exchange_rate: string;
  base_total: string;
  expected_on: string | null;
  supplier_invoice_number: string | null;
  notes: string | null;
  items_count: number;
  receipts_count: number;
  items: SupplierPoItemDto[];
  created_at: string;
  updated_at: string;
}

export interface PaginatedSupplierPosDto {
  data: SupplierPoDto[];
  meta: { page: number; limit: number; total: number; total_pages: number };
}

export interface GoodsReceiptItemDto {
  id: string;
  supplier_purchase_order_item_id: string;
  sku: string;
  product_name: string;
  variant_name: string;
  received_qty: string;
  accepted_qty: string;
  rejected_qty: string;
  note: string | null;
}

export interface GoodsReceiptDto {
  id: string;
  seller_id: string;
  supplier_purchase_order_id: string;
  po_number: string;
  warehouse_name: string;
  supplier_name: string;
  grn_number: string;
  received_at: string;
  notes: string | null;
  items: GoodsReceiptItemDto[];
  created_at: string;
}

export interface PaginatedGoodsReceiptsDto {
  data: GoodsReceiptDto[];
  meta: { page: number; limit: number; total: number; total_pages: number };
}

export interface StockMovementDto {
  id: string;
  seller_id: string;
  warehouse_id: string;
  warehouse_name: string;
  listing_variant_id: string;
  sku: string;
  product_name: string;
  variant_name: string;
  on_hand_delta: string;
  reserved_delta: string;
  goods_receipt_item_id: string | null;
  order_item_id: string | null;
  reason: string | null;
  created_by_name: string | null;
  created_at: string;
}

export interface PaginatedStockMovementsDto {
  data: StockMovementDto[];
  meta: { page: number; limit: number; total: number; total_pages: number };
}

export interface SellerInventoryOptionsDto {
  warehouses: Array<{
    id: string;
    name: string;
    code: string;
    is_default: boolean;
  }>;
  suppliers: Array<{ id: string; name: string; country_code: string }>;
  listing_variants: Array<{
    id: string;
    sku: string;
    product_name: string;
    variant_name: string;
    unit_code: string;
    currency_code: string;
  }>;
  currencies: Array<{
    code: string;
    name: string;
    symbol: string;
    minor_unit: number;
  }>;
}

export function useInventoryOptions(sellerId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.sellers.inventoryOptions(sellerId ?? ""),
    queryFn: () =>
      apiRequest<SellerInventoryOptionsDto>(
        `/sellers/${sellerId}/inventory/options`,
      ),
    enabled: Boolean(sellerId),
  });
}

export function useInventoryLevels(
  sellerId: string | undefined,
  params: {
    page?: number;
    limit?: number;
    warehouse_id?: string;
    search?: string;
    low_stock?: boolean;
  },
) {
  const queryParams = {
    page: params.page ?? 1,
    limit: params.limit ?? 20,
    warehouse_id: params.warehouse_id || undefined,
    search: params.search?.trim() || undefined,
    low_stock: params.low_stock ? true : undefined,
  };
  return useQuery({
    queryKey: queryKeys.sellers.inventory(sellerId ?? "", queryParams),
    queryFn: () =>
      apiRequest<PaginatedInventoryDto>(`/sellers/${sellerId}/inventory`, {
        query: queryParams,
      }),
    enabled: Boolean(sellerId),
  });
}

export function useUpdateReorderPoint(sellerId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      inventoryId,
      reorderPoint,
    }: {
      inventoryId: string;
      reorderPoint: string | null;
    }) =>
      apiRequest<InventoryLevelDto>(
        `/sellers/${sellerId}/inventory/${inventoryId}`,
        {
          method: "PATCH",
          body: { reorder_point: reorderPoint },
        },
      ),
    onSuccess: () => {
      if (!sellerId) return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.inventory(sellerId),
      });
    },
  });
}

export function useCreateStockAdjustment(sellerId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      warehouse_id: string;
      listing_variant_id: string;
      on_hand_delta: string;
      reserved_delta: string;
      reason: string;
    }) =>
      apiRequest(`/sellers/${sellerId}/inventory/adjustments`, {
        method: "POST",
        body: input,
      }),
    onSuccess: () => {
      if (!sellerId) return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.inventory(sellerId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.stockMovements(sellerId),
      });
    },
  });
}

export function useSupplierPos(
  sellerId: string | undefined,
  params: { page?: number; limit?: number; search?: string; status?: string },
) {
  const queryParams = {
    page: params.page ?? 1,
    limit: params.limit ?? 20,
    search: params.search?.trim() || undefined,
    status: params.status || undefined,
  };
  return useQuery({
    queryKey: queryKeys.sellers.supplierPos(sellerId ?? "", queryParams),
    queryFn: () =>
      apiRequest<PaginatedSupplierPosDto>(
        `/sellers/${sellerId}/supplier-purchase-orders`,
        { query: queryParams },
      ),
    enabled: Boolean(sellerId),
  });
}

export function useCreateSupplierPo(sellerId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      supplier_id: string;
      warehouse_id: string;
      currency_code: string;
      exchange_rate?: string;
      expected_on?: string | null;
      supplier_invoice_number?: string | null;
      notes?: string | null;
      status: "draft" | "ordered";
      items: Array<{
        listing_variant_id: string;
        quantity: string;
        unit_cost: string;
      }>;
    }) =>
      apiRequest<SupplierPoDto>(
        `/sellers/${sellerId}/supplier-purchase-orders`,
        { method: "POST", body: input },
      ),
    onSuccess: () => {
      if (!sellerId) return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.supplierPos(sellerId),
      });
    },
  });
}

export function useGoodsReceipts(
  sellerId: string | undefined,
  params: { page?: number; limit?: number },
) {
  const queryParams = {
    page: params.page ?? 1,
    limit: params.limit ?? 20,
  };
  return useQuery({
    queryKey: queryKeys.sellers.goodsReceipts(sellerId ?? "", queryParams),
    queryFn: () =>
      apiRequest<PaginatedGoodsReceiptsDto>(
        `/sellers/${sellerId}/goods-receipts`,
        { query: queryParams },
      ),
    enabled: Boolean(sellerId),
  });
}

export function useCreateGoodsReceipt(sellerId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      supplier_purchase_order_id: string;
      notes?: string | null;
      items: Array<{
        supplier_purchase_order_item_id: string;
        received_qty: string;
        accepted_qty: string;
        rejected_qty: string;
        note?: string | null;
      }>;
    }) =>
      apiRequest<GoodsReceiptDto>(`/sellers/${sellerId}/goods-receipts`, {
        method: "POST",
        body: input,
      }),
    onSuccess: () => {
      if (!sellerId) return;
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.goodsReceipts(sellerId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.supplierPos(sellerId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.inventory(sellerId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.sellers.stockMovements(sellerId),
      });
    },
  });
}

export function useStockMovements(
  sellerId: string | undefined,
  params: { page?: number; limit?: number; warehouse_id?: string },
) {
  const queryParams = {
    page: params.page ?? 1,
    limit: params.limit ?? 20,
    warehouse_id: params.warehouse_id || undefined,
  };
  return useQuery({
    queryKey: queryKeys.sellers.stockMovements(sellerId ?? "", queryParams),
    queryFn: () =>
      apiRequest<PaginatedStockMovementsDto>(
        `/sellers/${sellerId}/stock-movements`,
        { query: queryParams },
      ),
    enabled: Boolean(sellerId),
  });
}
