import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { assertCan } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import {
  CatalogModerationTable,
  type AdminProductRow,
} from "@/components/admin/CatalogModerationTable";

export const dynamic = "force-dynamic";

// --- Moderation server actions -------------------------------------------
// The admin service doesn't cover catalog moderation, so these operate on the
// product directly, guarded by the same catalog write permission vendors use.

async function archiveProductAction(id: string) {
  "use server";
  const user = await getCurrentUser();
  assertCan(user?.role, "product:write");
  await prisma.product.update({ where: { id }, data: { status: "ARCHIVED" } });
  await prisma.auditLog.create({
    data: { actorId: user?.id, action: "product.archived", target: id },
  });
  revalidatePath("/admin/catalog");
}

async function flagProductAction(id: string) {
  "use server";
  const user = await getCurrentUser();
  assertCan(user?.role, "product:write");
  // Flagging pulls the listing back to DRAFT so it leaves the storefront while
  // the vendor is asked to revise it.
  await prisma.product.update({ where: { id }, data: { status: "DRAFT" } });
  await prisma.auditLog.create({
    data: { actorId: user?.id, action: "product.flagged", target: id },
  });
  revalidatePath("/admin/catalog");
}

export default async function AdminCatalogPage() {
  const products = await prisma.product.findMany({
    take: 100,
    orderBy: { createdAt: "desc" },
    include: {
      vendor: { select: { storeName: true } },
      category: { select: { name: true } },
    },
  });

  const rows: AdminProductRow[] = products.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    vendorName: p.vendor.storeName,
    categoryName: p.category?.name ?? null,
    status: p.status,
    priceCents: p.priceCents,
    currency: p.currency,
    inventory: p.inventory,
    aiGenerated: p.aiGenerated,
    createdAt: p.createdAt,
  }));

  return (
    <div className="mx-auto max-w-[1200px] space-y-8">
      <header>
        <p className="eyebrow">Catalog</p>
        <h1 className="display mt-1 text-3xl">Catalog moderation</h1>
        <p className="mt-1 text-ink-muted">
          Products across every vendor. Flag a listing for revision or archive it from the
          storefront.
        </p>
      </header>

      <CatalogModerationTable
        products={rows}
        flagAction={flagProductAction}
        archiveAction={archiveProductAction}
      />
    </div>
  );
}
