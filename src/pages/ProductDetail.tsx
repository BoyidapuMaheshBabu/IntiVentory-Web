import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getCategory } from "../lib/categories";
import { formatDateTime, formatINR } from "../lib/format";
import { formatStock } from "../lib/formatQuantity";
import { supabase } from "../lib/supabase";
import type { Database } from "../types/database";

type Product = Database["public"]["Tables"]["products"]["Row"];
type Activity = Database["public"]["Tables"]["activities"]["Row"];
type SupabaseClient = NonNullable<typeof supabase>;

type DetailState =
  | { status: "loading" }
  | { status: "not-found" }
  | { status: "error" }
  | { status: "success"; product: Product; activities: Activity[] };

const DIMENSION_LABELS: Record<string, string> = {
  mass: "Mass",
  liquid: "Liquid",
  count: "Count",
};

const BASE_UNIT_BY_DIMENSION: Record<string, string> = {
  mass: "g",
  liquid: "ml",
  count: "units",
};

type HistoryFilter = "all" | "purchase" | "consume";

const HISTORY_FILTERS: { value: HistoryFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "purchase", label: "Purchases" },
  { value: "consume", label: "Consumes" },
];

export function ProductDetail() {
  const { productId } = useParams<{ productId: string }>();
  const [state, setState] = useState<DetailState>({ status: "loading" });
  const [reloadToken, setReloadToken] = useState(0);
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>("all");

  useEffect(() => {
    if (!productId) {
      setState({ status: "not-found" });
      return;
    }

    const client = supabase;

    if (!client) {
      setState({ status: "error" });
      return;
    }

    let cancelled = false;
    setState({ status: "loading" });

    async function loadProduct(db: SupabaseClient, id: string) {
      try {
        const { data: productData, error: productError } = await db
          .from("products")
          .select("*")
          .eq("id", id)
          .single();

        if (cancelled) return;

        if (productError) {
          if (productError.code === "PGRST116") {
            setState({ status: "not-found" });
          } else {
            setState({ status: "error" });
          }
          return;
        }

        if (!productData) {
          setState({ status: "not-found" });
          return;
        }

        const product = productData as Product;
        const { data: activityData, error: activityError } = await db
          .from("activities")
          .select("*")
          .eq("product_id", id)
          .order("created_at", { ascending: false });

        if (cancelled) return;

        if (activityError || !activityData) {
          setState({ status: "error" });
          return;
        }

        setState({
          status: "success",
          product,
          activities: activityData as Activity[],
        });
      } catch {
        if (!cancelled) {
          setState({ status: "error" });
        }
      }
    }

    loadProduct(client, productId);

    return () => {
      cancelled = true;
    };
  }, [productId, reloadToken]);

  if (state.status === "loading") {
    return (
      <section className="product-detail">
        <p className="category-loading" role="status">
          Loading product…
        </p>
      </section>
    );
  }

  if (state.status === "not-found") {
    return (
      <section className="product-detail product-missing">
        <h1 className="product-title">Product not found</h1>
        <p className="product-missing-copy">That product doesn’t exist.</p>
        <Link className="text-button strong" to="/">
          Back to Home
        </Link>
      </section>
    );
  }

  if (state.status === "error") {
    return (
      <section className="product-detail">
        <div className="category-error" role="alert">
          <p>We couldn’t load this product.</p>
          <button
            className="text-button strong"
            type="button"
            onClick={() => setReloadToken((value) => value + 1)}
          >
            Try again
          </button>
        </div>
      </section>
    );
  }

  const { product, activities } = state;
  const category = getCategory(product.category);
  const categoryName = category?.name ?? product.category;
  const dimensionLabel =
    DIMENSION_LABELS[product.dimension] ?? product.dimension;
  const baseUnit =
    BASE_UNIT_BY_DIMENSION[product.dimension] ?? product.dimension;
  const totalPurchasePaise = activities.reduce(
    (total, activity) =>
      activity.kind === "purchase"
        ? total + (activity.amount_paise ?? 0)
        : total,
    0,
  );
  const filteredActivities =
    historyFilter === "all"
      ? activities
      : activities.filter((activity) => activity.kind === historyFilter);
  const filteredEmptyMessage =
    historyFilter === "purchase"
      ? "No purchase activity yet."
      : historyFilter === "consume"
        ? "No consume activity yet."
        : "No activity yet.";

  return (
    <section className="product-detail" aria-labelledby="product-title">
      <div className="product-topbar">
        <Link className="category-back" to={`/category/${product.category}`}>
          <span aria-hidden="true">←</span>
          <span>Back to {categoryName}</span>
        </Link>
      </div>

      <header className="product-heading">
        <p className="category-eyebrow">Product</p>
        <h1 className="product-title" id="product-title">
          {product.name}
        </h1>
        <dl className="product-meta">
          <div className="product-meta-item">
            <dt>Category</dt>
            <dd>{categoryName}</dd>
          </div>
          <div className="product-meta-item">
            <dt>Dimension</dt>
            <dd>{dimensionLabel}</dd>
          </div>
          <div className="product-meta-item">
            <dt>Base unit</dt>
            <dd>{baseUnit}</dd>
          </div>
        </dl>
      </header>

      <div className="product-summary">
        <section
          className="product-summary-card"
          aria-labelledby="product-stock-label"
        >
          <p className="product-summary-label" id="product-stock-label">
            Current stock
          </p>
          <p className="product-summary-value">
            {formatStock(product.balance, product.dimension)}
          </p>
        </section>
        <section
          className="product-summary-card"
          aria-labelledby="product-spending-label"
        >
          <p className="product-summary-label" id="product-spending-label">
            Total purchase spending
          </p>
          <p className="product-summary-value">{formatINR(totalPurchasePaise)}</p>
        </section>
      </div>

      <section
        className="product-history"
        aria-labelledby="product-history-title"
      >
        <div className="product-history-head">
          <h2 className="product-section-title" id="product-history-title">
            History
          </h2>
          {activities.length > 0 && (
            <div
              className="history-filters"
              role="group"
              aria-label="Filter history"
            >
              {HISTORY_FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  className="history-filter"
                  type="button"
                  aria-pressed={historyFilter === filter.value}
                  onClick={() => setHistoryFilter(filter.value)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {activities.length === 0 ? (
          <p className="product-history-empty">No activity yet.</p>
        ) : filteredActivities.length === 0 ? (
          <p className="product-history-empty">{filteredEmptyMessage}</p>
        ) : (
          <ul className="history-list" aria-label="Activity history">
            {filteredActivities.map((activity) => {
              const quantity = formatStock(
                activity.quantity_base,
                product.dimension,
              );
              const isPurchase = activity.kind === "purchase";

              return (
                <li
                  key={activity.id}
                  className={
                    isPurchase
                      ? "history-row history-row-purchase"
                      : "history-row history-row-consume"
                  }
                >
                  <div className="history-row-head">
                    <span className="history-kind">
                      {isPurchase ? "Purchase" : "Consume"}
                    </span>
                    <span className="history-quantity">
                      {isPurchase ? `+${quantity}` : `-${quantity}`}
                    </span>
                  </div>
                  <div className="history-row-meta">
                    <time
                      className="history-date"
                      dateTime={activity.created_at}
                    >
                      {formatDateTime(activity.created_at)}
                    </time>
                    {isPurchase && (
                      <span className="history-amount">
                        {formatINR(activity.amount_paise ?? 0)}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </section>
  );
}
