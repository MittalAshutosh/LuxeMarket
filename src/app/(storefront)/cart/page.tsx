import Link from "next/link";
import { ArrowRight, Lock, ShoppingBag } from "lucide-react";
import { getCart, computeCartTotals } from "@/server/services/cart";
import { getCurrentUser } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { CartLineItem } from "@/components/storefront/CartLineItem";
import { OrderSummary } from "@/components/storefront/OrderSummary";
import type { CartData, CartTotals } from "@/components/storefront/types";

export const metadata = { title: "Your bag" };

/** Derive totals defensively — fall back to a subtotal-only calc if needed. */
function resolveTotals(cart: CartData, raw: unknown): CartTotals {
  const subtotal = cart.items.reduce(
    (sum, item) => sum + item.product.priceCents * item.quantity,
    0,
  );
  const t = (raw ?? {}) as Partial<CartTotals>;
  const subtotalCents = t.subtotalCents ?? subtotal;
  const shippingCents = t.shippingCents ?? (subtotalCents >= 20000 || subtotalCents === 0 ? 0 : 1500);
  const taxCents = t.taxCents ?? Math.round(subtotalCents * 0.08);
  return {
    subtotalCents,
    shippingCents,
    taxCents,
    totalCents: t.totalCents ?? subtotalCents + shippingCents + taxCents,
    currency: t.currency ?? cart.items[0]?.product.currency ?? "USD",
  };
}

function EmptyState({ signedOut }: { signedOut?: boolean }) {
  return (
    <div className="container flex flex-col items-center py-24 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-ivory-deep text-ink-muted">
        <ShoppingBag className="h-7 w-7" strokeWidth={1.5} />
      </span>
      <h1 className="mt-6 font-serif text-3xl tracking-tight text-ink">
        {signedOut ? "Sign in to view your bag" : "Your bag is empty"}
      </h1>
      <p className="mt-3 max-w-sm text-ink-muted">
        {signedOut
          ? "Sign in to see the pieces you've saved and continue to checkout."
          : "Once you add pieces to your bag they'll appear here, ready for checkout."}
      </p>
      <div className="mt-8 flex gap-3">
        {signedOut ? (
          <Button asChild size="lg">
            <Link href="/login?callbackUrl=/cart">Sign in</Link>
          </Button>
        ) : null}
        <Button asChild variant={signedOut ? "outline" : "primary"} size="lg">
          <Link href="/search">Explore the edit</Link>
        </Button>
      </div>
    </div>
  );
}

export default async function CartPage() {
  const user = await getCurrentUser().catch(() => null);
  if (!user) return <EmptyState signedOut />;

  const cart = ((await getCart(user.id).catch(() => null)) as CartData | null) ?? { items: [] };
  if (!cart.items || cart.items.length === 0) return <EmptyState />;

  const rawTotals = await computeCartTotals(cart.items).catch(() => null);
  const totals = resolveTotals(cart, rawTotals);
  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="container py-10 md:py-14">
      <header className="border-b border-ink/8 pb-6">
        <h1 className="font-serif text-3xl tracking-tight text-ink sm:text-4xl">Your bag</h1>
        <p className="mt-2 text-sm text-ink-muted">
          {itemCount} {itemCount === 1 ? "item" : "items"}
        </p>
      </header>

      <div className="mt-8 grid gap-12 lg:grid-cols-[1fr_380px] lg:gap-16">
        <div className="divide-y divide-ink/8">
          {cart.items.map((item) => (
            <CartLineItem key={item.id} item={item} />
          ))}
        </div>

        <aside className="lg:sticky lg:top-28 lg:h-fit">
          <OrderSummary
            totals={totals}
            itemCount={itemCount}
            note={
              <span className="flex items-center gap-1.5">
                <Lock className="h-3 w-3" />
                Taxes and shipping calculated at checkout.
              </span>
            }
          >
            <Button asChild size="lg" className="w-full">
              <Link href="/checkout">
                Proceed to checkout
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="ghost" size="sm" className="mt-2 w-full">
              <Link href="/search">Continue shopping</Link>
            </Button>
          </OrderSummary>
        </aside>
      </div>
    </div>
  );
}
