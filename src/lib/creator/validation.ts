import { FIELD_LIMITS, FILE_LIMITS } from "./constants";
import type { ProductDraft } from "@/types/product";

export type ValidationErrors = Record<string, string>;

function isValidImageType(type: string): boolean {
  return FILE_LIMITS.cover.accept.split(",").includes(type);
}

function isValidPdfType(type: string): boolean {
  return type === "application/pdf";
}

export function validateInfoStep(data: ProductDraft): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!data.title?.trim()) {
    errors.title = "Product title is required.";
  } else if (data.title.length > FIELD_LIMITS.title) {
    errors.title = `Title must be ${FIELD_LIMITS.title} characters or fewer.`;
  }

  if (!data.shortDescription?.trim()) {
    errors.shortDescription = "Short description is required.";
  } else if (data.shortDescription.length > FIELD_LIMITS.shortDescription) {
    errors.shortDescription = `Short description must be ${FIELD_LIMITS.shortDescription} characters or fewer.`;
  }

  if (!data.fullDescription?.trim()) {
    errors.fullDescription = "Full description is required.";
  } else if (data.fullDescription.length > FIELD_LIMITS.fullDescription) {
    errors.fullDescription = `Full description must be ${FIELD_LIMITS.fullDescription} characters or fewer.`;
  }

  if (!data.category?.trim()) {
    errors.category = "Please select a category.";
  }

  if (!data.targetAudience?.trim()) {
    errors.targetAudience = "Target audience is required.";
  } else if (data.targetAudience.length > FIELD_LIMITS.targetAudience) {
    errors.targetAudience = `Target audience must be ${FIELD_LIMITS.targetAudience} characters or fewer.`;
  }

  const outcomes = (data.learningOutcomes ?? []).filter((o) => o.trim());
  if (outcomes.length === 0) {
    errors.learningOutcomes = "Add at least one learning outcome or benefit.";
  }

  return errors;
}

export function validateMediaStep(data: ProductDraft): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!data.coverImageDataUrl && !data.coverImageName) {
    errors.coverImage = "Cover image is required.";
  }

  if (!data.digitalFileName) {
    errors.digitalFile = "Digital file (PDF) is required.";
  }

  return errors;
}

export function validatePricingStep(data: ProductDraft): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!data.isFree) {
    if (data.price === undefined || data.price === null || data.price <= 0) {
      errors.price = "Enter a price greater than $0, or mark the product as free.";
    }
    if (
      data.discountPrice != null &&
      data.discountPrice > 0 &&
      data.price != null &&
      data.discountPrice >= data.price
    ) {
      errors.discountPrice = "Discount price must be less than the regular price.";
    }
  }

  return errors;
}

export function validateCoverFile(file: File): string | null {
  if (!isValidImageType(file.type)) {
    return `Cover must be ${FILE_LIMITS.cover.label}.`;
  }
  if (file.size > FILE_LIMITS.cover.maxBytes) {
    return `Cover image must be ${FILE_LIMITS.cover.maxBytes / (1024 * 1024)}MB or smaller.`;
  }
  return null;
}

export function validateDigitalFile(file: File): string | null {
  if (!isValidPdfType(file.type)) {
    return "Digital file must be a PDF.";
  }
  if (file.size > FILE_LIMITS.digital.maxBytes) {
    return `PDF must be ${FILE_LIMITS.digital.maxBytes / (1024 * 1024)}MB or smaller.`;
  }
  return null;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.readAsDataURL(file);
  });
}
