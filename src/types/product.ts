export type ProductStatus =
  | "Draft"
  | "Pending Review"
  | "Approved"
  | "Rejected"
  | "Published";

export type CreatorProduct = {
  id: string;
  creatorId: string;
  creatorName: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  tags: string[];
  targetAudience: string;
  learningOutcomes: string[];
  coverImageDataUrl: string | null;
  coverImageName: string | null;
  digitalFileDataUrl: string | null;
  digitalFileName: string | null;
  digitalFileSize: number | null;
  isFree: boolean;
  price: number;
  discountPrice: number | null;
  status: ProductStatus;
  coverGradient: string;
  createdAt: string;
  updatedAt: string;
};

export type ProductFormData = Omit<
  CreatorProduct,
  "id" | "creatorId" | "creatorName" | "status" | "coverGradient" | "createdAt" | "updatedAt"
>;

export type ProductDraft = Partial<ProductFormData> & {
  id?: string;
  status?: ProductStatus;
  coverGradient?: string;
};

export const PRODUCT_STATUSES: ProductStatus[] = [
  "Draft",
  "Pending Review",
  "Approved",
  "Rejected",
  "Published",
];

export const UPLOAD_STEPS = [
  { id: 1, label: "Product Info", shortLabel: "Info" },
  { id: 2, label: "Media", shortLabel: "Media" },
  { id: 3, label: "Pricing", shortLabel: "Pricing" },
  { id: 4, label: "Preview", shortLabel: "Preview" },
  { id: 5, label: "Submit", shortLabel: "Submit" },
] as const;

export type UploadStepId = (typeof UPLOAD_STEPS)[number]["id"];
