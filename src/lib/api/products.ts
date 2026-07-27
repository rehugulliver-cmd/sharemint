/**
 * Product API layer — stub implementations ready for Supabase swap.
 * Components should import from here, not productStore directly.
 */

import {
  createEmptyDraft,
  deleteProduct,
  draftFromProduct,
  duplicateProduct,
  getCreatorProducts,
  getProductById,
  getProductsByStatus,
  saveProductDraft,
  submitProductForReview,
} from "@/lib/creator/productStore";
import type { CreatorProduct, ProductDraft, ProductStatus } from "@/types/product";

const MOCK_DELAY_MS = 400;

function delay<T>(value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), MOCK_DELAY_MS));
}

export const productsApi = {
  list: (): Promise<CreatorProduct[]> => delay(getCreatorProducts()),

  listByStatus: (status: ProductStatus): Promise<CreatorProduct[]> =>
    delay(getProductsByStatus(status)),

  getById: (id: string): Promise<CreatorProduct | undefined> =>
    delay(getProductById(id)),

  createDraft: (): Promise<ProductDraft> => delay(createEmptyDraft()),

  loadDraft: (id: string): Promise<ProductDraft | null> => {
    const product = getProductById(id);
    return delay(product ? draftFromProduct(product) : null);
  },

  saveDraft: (draft: ProductDraft): Promise<CreatorProduct> =>
    delay(saveProductDraft(draft)),

  submitForReview: (draft: ProductDraft): Promise<CreatorProduct> =>
    delay(submitProductForReview(draft)),

  delete: (id: string): Promise<void> => delay(deleteProduct(id)),

  duplicate: (id: string): Promise<CreatorProduct | null> =>
    delay(duplicateProduct(id)),
};

export type ProductsApi = typeof productsApi;
