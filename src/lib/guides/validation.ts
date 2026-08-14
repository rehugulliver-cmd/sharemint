import { ALL_CATEGORIES } from "@/types/browse";
import type { CreateGuideInput, Guide, GuideFieldErrors } from "./types";

const TITLE_MAX_LENGTH = 150;
const SHORT_DESCRIPTION_MAX_LENGTH = 200;
const DESCRIPTION_MAX_LENGTH = 20000;
const PRICE_MAX = 100000;

const VALID_CATEGORIES: readonly string[] = ALL_CATEGORIES;

/**
 * Server-side field validation shared by create and update flows. Never
 * trust browser-side validation alone — this runs inside the GuideService
 * regardless of what the client submitted.
 */
export function validateGuideFields(
  input: Partial<CreateGuideInput>,
): GuideFieldErrors {
  const errors: GuideFieldErrors = {};

  if (input.title !== undefined) {
    const title = input.title.trim();
    if (!title) {
      errors.title = "Title is required.";
    } else if (title.length > TITLE_MAX_LENGTH) {
      errors.title = `Title must be ${TITLE_MAX_LENGTH} characters or fewer.`;
    }
  }

  if (
    input.shortDescription !== undefined &&
    input.shortDescription.length > SHORT_DESCRIPTION_MAX_LENGTH
  ) {
    errors.shortDescription = `Short description must be ${SHORT_DESCRIPTION_MAX_LENGTH} characters or fewer.`;
  }

  if (
    input.description !== undefined &&
    input.description.length > DESCRIPTION_MAX_LENGTH
  ) {
    errors.description = "Description is too long.";
  }

  if (input.category !== undefined) {
    if (!input.category || !VALID_CATEGORIES.includes(input.category)) {
      errors.category = "Select a valid category.";
    }
  }

  if (input.price !== undefined && input.price !== null) {
    if (!Number.isFinite(input.price) || input.price < 0) {
      errors.price = "Price must be zero or a positive number.";
    } else if (input.price > PRICE_MAX) {
      errors.price = `Price must be ${PRICE_MAX.toLocaleString()} or less.`;
    }
  }

  if (input.currency !== undefined && !/^[A-Z]{3}$/.test(input.currency)) {
    errors.currency = "Select a valid currency.";
  }

  return errors;
}

export type PublishReadinessItem = {
  key: string;
  /** Short label for the "Publish Readiness" checklist, e.g. "Title". */
  label: string;
  /** Longer label used in the blocker sentence, e.g. "a title". */
  blockerLabel: string;
  met: boolean;
};

type PublishRequirement = {
  key: string;
  check: (guide: Guide) => boolean;
  label: string;
  blockerLabel: string;
};

/**
 * Single source of truth for "is this guide allowed to publish". Both the
 * server-side `publishGuide()` guard and the client-facing Publish Readiness
 * checklist read from this list, so the UI can never claim a guide is ready
 * when the server would actually reject the publish (and vice versa).
 */
const PUBLISH_REQUIREMENTS: PublishRequirement[] = [
  { key: "title", check: (g) => Boolean(g.title?.trim()), label: "Title", blockerLabel: "a title" },
  {
    key: "description",
    check: (g) => Boolean(g.description?.trim()),
    label: "Description",
    blockerLabel: "a description",
  },
  { key: "category", check: (g) => Boolean(g.category), label: "Category", blockerLabel: "a category" },
  {
    key: "price",
    check: (g) => g.price !== null && g.price >= 0,
    label: "Price",
    blockerLabel: "a valid price",
  },
  { key: "currency", check: (g) => Boolean(g.currency), label: "Currency", blockerLabel: "a currency" },
  {
    key: "pdf",
    check: (g) => Boolean(g.pdf_path),
    label: "Guide PDF",
    blockerLabel: "an uploaded PDF",
  },
  {
    key: "thumbnail",
    check: (g) => Boolean(g.thumbnail_path),
    label: "Thumbnail",
    blockerLabel: "a thumbnail image",
  },
];

/** Every publish requirement plus whether this guide currently satisfies it. */
export function getPublishReadiness(guide: Guide): PublishReadinessItem[] {
  return PUBLISH_REQUIREMENTS.map((req) => ({
    key: req.key,
    label: req.label,
    blockerLabel: req.blockerLabel,
    met: req.check(guide),
  }));
}

/** Returns human-readable labels for whatever is missing before a guide can be published. */
export function getPublishBlockers(guide: Guide): string[] {
  return getPublishReadiness(guide)
    .filter((item) => !item.met)
    .map((item) => item.blockerLabel);
}

export function formatBlockerList(blockers: string[]): string {
  if (blockers.length === 0) return "";
  if (blockers.length === 1) return blockers[0];
  return `${blockers.slice(0, -1).join(", ")} and ${blockers[blockers.length - 1]}`;
}
