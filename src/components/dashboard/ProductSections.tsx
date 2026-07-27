"use client";

"use client";

import {
  Copy,
  Eye,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { Badge, productStatusBadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { productsApi } from "@/lib/api/products";
import { cn } from "@/lib/utils";
import type { CreatorProduct, ProductStatus } from "@/types/product";

type ProductCardProps = {
  product: CreatorProduct;
  onRefresh: () => void;
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function ProductCard({ product, onRefresh }: ProductCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const displayPrice = product.isFree
    ? "Free"
    : `$${product.discountPrice ?? product.price}`;

  async function handleDelete() {
    if (!confirm(`Delete "${product.title}"? This cannot be undone.`)) return;
    setIsDeleting(true);
    await productsApi.delete(product.id);
    onRefresh();
  }

  async function handleDuplicate() {
    await productsApi.duplicate(product.id);
    setMenuOpen(false);
    onRefresh();
  }

  return (
    <article className="sm-card overflow-hidden p-0 transition-shadow hover:shadow-[var(--shadow-card-hover)]">
      <div className="relative aspect-[16/10] bg-gradient-to-br">
        {product.coverImageDataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.coverImageDataUrl}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <div
            className={cn("h-full w-full bg-gradient-to-br", product.coverGradient)}
          />
        )}
        <div className="absolute left-3 top-3">
          <Badge variant={productStatusBadgeVariant(product.status)}>
            {product.status}
          </Badge>
        </div>
      </div>

      <div className="p-4">
        <h3 className="line-clamp-2 font-semibold text-foreground">
          {product.title}
        </h3>
        <p className="mt-1 text-lg font-bold text-brand-700">{displayPrice}</p>
        <p className="mt-2 text-xs text-slate-500">
          Created {formatDate(product.createdAt)} · Updated{" "}
          {formatDate(product.updatedAt)}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="secondary"
            href={`/dashboard/creator/upload?productId=${product.id}`}
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </Button>
          <Button
            size="sm"
            variant="outline"
            href={`/dashboard/creator/upload?productId=${product.id}&step=4`}
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </Button>
          <div className="relative ml-auto">
            <button
              type="button"
              aria-label="More actions"
              onClick={() => setMenuOpen((o) => !o)}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-background-secondary"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 z-10 mt-1 w-40 overflow-hidden rounded-xl border border-border bg-white py-1 shadow-lg">
                <button
                  type="button"
                  onClick={handleDuplicate}
                  className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-slate-700 hover:bg-brand-50"
                >
                  <Copy className="h-4 w-4" />
                  Duplicate
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-danger hover:bg-danger-light"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

type ProductSectionProps = {
  title: string;
  description: string;
  status: ProductStatus;
  products: CreatorProduct[];
  onRefresh: () => void;
  emptyMessage: string;
};

export function ProductSection({
  title,
  description,
  products,
  onRefresh,
  emptyMessage,
}: Omit<ProductSectionProps, "status">) {
  return (
    <section className="mt-8">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-foreground">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
      {products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-background-secondary px-6 py-10 text-center">
          <p className="text-sm text-slate-500">{emptyMessage}</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onRefresh={onRefresh}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export function ProductSections({
  products,
  onRefresh,
}: {
  products: CreatorProduct[];
  onRefresh: () => void;
}) {
  const byStatus = (status: ProductStatus) =>
    products.filter((p) => p.status === status);

  return (
    <>
      <ProductSection
        title="Drafts"
        description="Products you're still working on."
        products={byStatus("Draft")}
        onRefresh={onRefresh}
        emptyMessage="No drafts yet. Start a new product to save your progress."
      />
      <ProductSection
        title="Pending Review"
        description="Submitted and awaiting approval."
        products={byStatus("Pending Review")}
        onRefresh={onRefresh}
        emptyMessage="No products pending review."
      />
      <ProductSection
        title="Published"
        description="Live products in the ShareMint marketplace."
        products={byStatus("Published")}
        onRefresh={onRefresh}
        emptyMessage="No published products yet."
      />
      <ProductSection
        title="Rejected"
        description="Products that need changes before resubmitting."
        products={byStatus("Rejected")}
        onRefresh={onRefresh}
        emptyMessage="No rejected products."
      />
    </>
  );
}
