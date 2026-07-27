import { creatorGuides } from "@/components/dashboard/mockData";
import {
  pickCoverGradient,
  STORAGE_KEYS,
} from "@/lib/creator/constants";
import { getMockUser } from "@/lib/mockAuth";
import type { CreatorProduct, ProductDraft, ProductStatus } from "@/types/product";

function now(): string {
  return new Date().toISOString();
}

function generateId(): string {
  return `prod_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function readAll(): CreatorProduct[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(STORAGE_KEYS.products);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as CreatorProduct[];
  } catch {
    return [];
  }
}

function writeAll(products: CreatorProduct[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
}

function getCreatorId(): string {
  const user = getMockUser();
  return user?.email ?? "demo@sharemint.com";
}

function getCreatorName(): string {
  const user = getMockUser();
  if (!user) return "Creator";
  return `${user.firstName} ${user.lastName}`.trim() || user.firstName || "Creator";
}

/** Seed mock published guides once for demo continuity */
export function seedProductsIfNeeded(): void {
  if (typeof window === "undefined") return;
  if (localStorage.getItem(STORAGE_KEYS.seeded)) return;

  const creatorId = getCreatorId();
  const creatorName = getCreatorName();
  const seeded: CreatorProduct[] = creatorGuides.map((guide) => ({
    id: `seed_${guide.id}`,
    creatorId,
    creatorName,
    title: guide.title,
    shortDescription: `${guide.title} — premium digital guide.`,
    fullDescription: `Complete guide: ${guide.title}.`,
    category: guide.category.toLowerCase(),
    tags: [guide.category.toLowerCase()],
    targetAudience: "Creators and professionals",
    learningOutcomes: ["Apply proven strategies", "Build practical skills"],
    coverImageDataUrl: null,
    coverImageName: null,
    digitalFileDataUrl: null,
    digitalFileName: "guide.pdf",
    digitalFileSize: 2_400_000,
    isFree: false,
    price: guide.price,
    discountPrice: null,
    status: guide.status === "Archived" ? "Draft" : "Published",
    coverGradient: guide.coverGradient,
    createdAt: now(),
    updatedAt: now(),
  }));

  writeAll(seeded);
  localStorage.setItem(STORAGE_KEYS.seeded, "1");
}

export function getCreatorProducts(): CreatorProduct[] {
  seedProductsIfNeeded();
  const creatorId = getCreatorId();
  return readAll()
    .filter((p) => p.creatorId === creatorId)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export function getProductById(id: string): CreatorProduct | undefined {
  return readAll().find((p) => p.id === id);
}

export function createEmptyDraft(): ProductDraft {
  return {
    title: "",
    shortDescription: "",
    fullDescription: "",
    category: "business",
    tags: [],
    targetAudience: "",
    learningOutcomes: [""],
    coverImageDataUrl: null,
    coverImageName: null,
    digitalFileDataUrl: null,
    digitalFileName: null,
    digitalFileSize: null,
    isFree: false,
    price: 0,
    discountPrice: null,
  };
}

export function draftFromProduct(product: CreatorProduct): ProductDraft {
  return {
    id: product.id,
    title: product.title,
    shortDescription: product.shortDescription,
    fullDescription: product.fullDescription,
    category: product.category,
    tags: product.tags,
    targetAudience: product.targetAudience,
    learningOutcomes: product.learningOutcomes,
    coverImageDataUrl: product.coverImageDataUrl,
    coverImageName: product.coverImageName,
    digitalFileDataUrl: product.digitalFileDataUrl,
    digitalFileName: product.digitalFileName,
    digitalFileSize: product.digitalFileSize,
    isFree: product.isFree,
    price: product.price,
    discountPrice: product.discountPrice,
    status: product.status,
    coverGradient: product.coverGradient,
  };
}

function draftToProduct(
  draft: ProductDraft,
  status: ProductStatus,
  existing?: CreatorProduct,
): CreatorProduct {
  const id = draft.id ?? existing?.id ?? generateId();
  const timestamp = now();

  return {
    id,
    creatorId: existing?.creatorId ?? getCreatorId(),
    creatorName: existing?.creatorName ?? getCreatorName(),
    title: draft.title?.trim() ?? "",
    shortDescription: draft.shortDescription?.trim() ?? "",
    fullDescription: draft.fullDescription?.trim() ?? "",
    category: draft.category ?? "business",
    tags: (draft.tags ?? []).map((t) => t.trim()).filter(Boolean),
    targetAudience: draft.targetAudience?.trim() ?? "",
    learningOutcomes: (draft.learningOutcomes ?? []).map((o) => o.trim()).filter(Boolean),
    coverImageDataUrl: draft.coverImageDataUrl ?? null,
    coverImageName: draft.coverImageName ?? null,
    digitalFileDataUrl: draft.digitalFileDataUrl ?? null,
    digitalFileName: draft.digitalFileName ?? null,
    digitalFileSize: draft.digitalFileSize ?? null,
    isFree: draft.isFree ?? false,
    price: draft.isFree ? 0 : (draft.price ?? 0),
    discountPrice: draft.discountPrice ?? null,
    status,
    coverGradient:
      draft.coverGradient ?? existing?.coverGradient ?? pickCoverGradient(id),
    createdAt: existing?.createdAt ?? timestamp,
    updatedAt: timestamp,
  };
}

export function saveProductDraft(draft: ProductDraft): CreatorProduct {
  const existing = draft.id ? getProductById(draft.id) : undefined;
  const product = draftToProduct(draft, "Draft", existing);
  const all = readAll().filter((p) => p.id !== product.id);
  writeAll([product, ...all]);
  return product;
}

export function submitProductForReview(draft: ProductDraft): CreatorProduct {
  const existing = draft.id ? getProductById(draft.id) : undefined;
  const product = draftToProduct(draft, "Pending Review", existing);
  const all = readAll().filter((p) => p.id !== product.id);
  writeAll([product, ...all]);
  return product;
}

export function deleteProduct(id: string): void {
  writeAll(readAll().filter((p) => p.id !== id));
}

export function duplicateProduct(id: string): CreatorProduct | null {
  const source = getProductById(id);
  if (!source) return null;

  const copy: CreatorProduct = {
    ...source,
    id: generateId(),
    title: `${source.title} (Copy)`,
    status: "Draft",
    createdAt: now(),
    updatedAt: now(),
  };

  writeAll([copy, ...readAll()]);
  return copy;
}

export function getProductsByStatus(status: ProductStatus): CreatorProduct[] {
  return getCreatorProducts().filter((p) => p.status === status);
}
