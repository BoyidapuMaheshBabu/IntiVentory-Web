import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { StockActionForm } from "../components/StockActionForm";
import type { StockActionMode } from "../components/StockActionForm";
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

type HistoryFilter = "all" | "purchase" | "consume";

const HISTORY_FILTERS: { value: HistoryFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "purchase", label: "Purchases" },
  { value: "consume", label: "Consumes" },
];

type LifecycleDialog = "archive" | "delete";

const ARCHIVE_ERROR_MESSAGE =
  "We couldn’t archive this product. Please try again.";
const RESTORE_ERROR_MESSAGE =
  "We couldn’t restore this product. Please try again.";
const DELETE_ERROR_MESSAGE =
  "We couldn’t delete this product. Please try again.";
const DELETE_HISTORY_MESSAGE =
  "Cannot delete — this product has activity history.";

export function ProductDetail() {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const [state, setState] = useState<DetailState>({ status: "loading" });
  const [reloadToken, setReloadToken] = useState(0);
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>("all");
  const [activeAction, setActiveAction] = useState<StockActionMode | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [lifecycleDialog, setLifecycleDialog] =
    useState<LifecycleDialog | null>(null);
  const [lifecycleBusy, setLifecycleBusy] = useState(false);
  const [lifecycleError, setLifecycleError] = useState<string | null>(null);
  const loadedProductIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!actionNotice) return;

    const timeout = window.setTimeout(() => setActionNotice(null), 4000);
    return () => window.clearTimeout(timeout);
  }, [actionNotice]);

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
    if (loadedProductIdRef.current !== productId) {
      setState({ status: "loading" });
    }

    async function loadProduct(db: SupabaseClient, id: string) {
      try {
        const { data: productData, error: productError } = await db
          .from("products")
          .select("*")
          .eq("id", id)
          .single();

        if (cancelled) return;

        if (productError) {
          loadedProductIdRef.current = null;
          if (productError.code === "PGRST116") {
            setState({ status: "not-found" });
          } else {
            setState({ status: "error" });
          }
          return;
        }

        if (!productData) {
          loadedProductIdRef.current = null;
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
          loadedProductIdRef.current = null;
          setState({ status: "error" });
          return;
        }

        loadedProductIdRef.current = id;
        setState({
          status: "success",
          product,
          activities: activityData as Activity[],
        });
      } catch {
        if (!cancelled) {
          loadedProductIdRef.current = null;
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
  const canDelete = activities.length === 0;

  function handleStockSuccess() {
    if (!activeAction) return;

    setActiveAction(null);
    setActionNotice(
      activeAction === "purchase" ? "Purchase recorded." : "Consume recorded.",
    );
    setReloadToken((value) => value + 1);
  }

  function openLifecycleDialog(dialog: LifecycleDialog) {
    if (lifecycleBusy) return;

    setLifecycleError(null);
    setLifecycleDialog(dialog);
  }

  function closeLifecycleDialog() {
    if (lifecycleBusy) return;

    setLifecycleDialog(null);
  }

  async function handleArchiveConfirm() {
    if (!supabase || lifecycleBusy) return;

    setLifecycleBusy(true);
    setLifecycleError(null);

    try {
      const { error } = await supabase.rpc("archive_product", {
        p_product_id: product.id,
      });

      if (error) {
        setLifecycleError(ARCHIVE_ERROR_MESSAGE);
        setLifecycleBusy(false);
        setLifecycleDialog(null);
        return;
      }

      navigate(`/category/${product.category}`);
    } catch {
      setLifecycleError(ARCHIVE_ERROR_MESSAGE);
      setLifecycleBusy(false);
      setLifecycleDialog(null);
    }
  }

  async function handleRestore() {
    if (!supabase || lifecycleBusy) return;

    setLifecycleBusy(true);
    setLifecycleError(null);

    try {
      const { error } = await supabase.rpc("restore_product", {
        p_product_id: product.id,
      });

      if (error) {
        setLifecycleError(RESTORE_ERROR_MESSAGE);
        setLifecycleBusy(false);
        return;
      }

      setLifecycleBusy(false);
      setReloadToken((value) => value + 1);
    } catch {
      setLifecycleError(RESTORE_ERROR_MESSAGE);
      setLifecycleBusy(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!supabase || lifecycleBusy || !canDelete) return;

    setLifecycleBusy(true);
    setLifecycleError(null);

    try {
      const { error } = await supabase.rpc("delete_product_if_empty", {
        p_product_id: product.id,
      });

      if (error) {
        setLifecycleError(
          error.message.includes("activity history")
            ? DELETE_HISTORY_MESSAGE
            : DELETE_ERROR_MESSAGE,
        );
        setLifecycleBusy(false);
        setLifecycleDialog(null);
        return;
      }

      navigate(`/category/${product.category}`);
    } catch {
      setLifecycleError(DELETE_ERROR_MESSAGE);
      setLifecycleBusy(false);
      setLifecycleDialog(null);
    }
  }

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
        <div className="product-title-row">
          <h1 className="product-title" id="product-title">
            {product.name}
          </h1>
          {product.is_archived && (
            <span className="archived-badge">Archived</span>
          )}
        </div>
        <dl className="product-meta">
          <div className="product-meta-item">
            <dt>Category</dt>
            <dd>{categoryName}</dd>
          </div>
          <div className="product-meta-item">
            <dt>Dimension</dt>
            <dd>{dimensionLabel}</dd>
          </div>
        </dl>
      </header>

      <div className="product-actions" role="group" aria-label="Stock actions">
        <button
          className="primary-button"
          type="button"
          onClick={() => setActiveAction("purchase")}
        >
          Purchase
        </button>
        <button
          className="secondary-button"
          type="button"
          onClick={() => setActiveAction("consume")}
        >
          Consume
        </button>
      </div>

      {actionNotice && (
        <p className="product-action-notice" role="status">
          {actionNotice}
        </p>
      )}

      <div
        className="product-lifecycle"
        role="group"
        aria-label="Product lifecycle"
      >
        {product.is_archived ? (
          <button
            className="secondary-button"
            type="button"
            onClick={handleRestore}
            disabled={lifecycleBusy}
          >
            {lifecycleBusy ? "Restoring…" : "Restore"}
          </button>
        ) : (
          <button
            className="secondary-button"
            type="button"
            onClick={() => openLifecycleDialog("archive")}
            disabled={lifecycleBusy}
          >
            Archive
          </button>
        )}
        <button
          className="secondary-button lifecycle-delete"
          type="button"
          onClick={() => openLifecycleDialog("delete")}
          disabled={!canDelete || lifecycleBusy}
          aria-describedby={canDelete ? undefined : "product-delete-hint"}
        >
          Delete
        </button>
      </div>

      {!canDelete && (
        <p className="product-lifecycle-hint" id="product-delete-hint">
          {DELETE_HISTORY_MESSAGE}
        </p>
      )}

      {lifecycleError && (
        <p className="form-error" role="alert">
          {lifecycleError}
        </p>
      )}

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

      {activeAction && (
        <StockActionForm
          product={{
            id: product.id,
            name: product.name,
            dimension: product.dimension,
          }}
          mode={activeAction}
          onClose={() => setActiveAction(null)}
          onSuccess={handleStockSuccess}
        />
      )}

      {lifecycleDialog === "archive" && (
        <ConfirmDialog
          title="Archive product"
          message="Archive this product? It will be hidden from the active list but its history stays intact. You can restore it later."
          confirmLabel="Archive"
          busy={lifecycleBusy}
          onConfirm={handleArchiveConfirm}
          onCancel={closeLifecycleDialog}
        />
      )}

      {lifecycleDialog === "delete" && (
        <ConfirmDialog
          title="Delete product"
          message="Delete this product permanently? This cannot be undone."
          confirmLabel="Delete"
          tone="danger"
          busy={lifecycleBusy}
          onConfirm={handleDeleteConfirm}
          onCancel={closeLifecycleDialog}
        />
      )}
    </section>
  );
}
