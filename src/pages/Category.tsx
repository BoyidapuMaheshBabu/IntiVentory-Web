import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { AddProductForm } from "../components/AddProductForm";
import { getCategory } from "../lib/categories";
import { formatStock } from "../lib/formatQuantity";
import { supabase } from "../lib/supabase";
import type { Database } from "../types/database";

type Product = Database["public"]["Tables"]["products"]["Row"];
type SupabaseClient = NonNullable<typeof supabase>;

type ProductsState =
  | { status: "loading" }
  | { status: "success"; products: Product[] }
  | { status: "error" };

type CategoryView = "active" | "archived";

const NOTICE_DURATION_MS = 4000;

export function Category() {
  const { categoryId } = useParams<{ categoryId: string }>();
  const category = getCategory(categoryId);
  const [state, setState] = useState<ProductsState>({ status: "loading" });
  const [reloadToken, setReloadToken] = useState(0);
  const [view, setView] = useState<CategoryView>("active");
  const [formOpen, setFormOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!category) return;

    const client = supabase;
    const slug = category.slug;

    if (!client) {
      setState({ status: "error" });
      return;
    }

    let cancelled = false;
    setState({ status: "loading" });

    async function loadProducts(db: SupabaseClient) {
      try {
        const { data, error } = await db
          .from("products")
          .select("*")
          .eq("category", slug)
          .eq("is_archived", view === "archived")
          .order("created_at", { ascending: true });

        if (cancelled) return;

        if (error || !data) {
          setState({ status: "error" });
          return;
        }

        setState({ status: "success", products: data as Product[] });
      } catch {
        if (!cancelled) {
          setState({ status: "error" });
        }
      }
    }

    loadProducts(client);

    return () => {
      cancelled = true;
    };
  }, [category, reloadToken, view]);

  useEffect(() => {
    if (!notice) return;

    const timer = window.setTimeout(() => setNotice(null), NOTICE_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [notice]);

  function handleCreated() {
    setFormOpen(false);
    setNotice("Product added.");
    setReloadToken((value) => value + 1);
  }

  if (!category) {
    return (
      <section className="category category-missing">
        <h1 className="category-title">Category not found</h1>
        <p className="category-missing-copy">That category doesn’t exist.</p>
        <Link className="text-button strong" to="/">
          Back to Home
        </Link>
      </section>
    );
  }

  return (
    <section className="category" aria-labelledby="category-title">
      <div className="category-topbar">
        <Link className="category-back" to="/">
          <span aria-hidden="true">←</span>
          <span>Back to Home</span>
        </Link>
        {view === "active" && (
          <button
            className="primary-button category-add"
            type="button"
            onClick={() => setFormOpen(true)}
          >
            Add product
          </button>
        )}
      </div>

      <header className="category-heading">
        <p className="category-eyebrow">Category</p>
        <h1 className="category-title" id="category-title">
          {category.name}
        </h1>
      </header>

      <div
        className="category-view-toggle"
        role="group"
        aria-label="Product visibility"
      >
        <button
          className="category-view-option"
          type="button"
          aria-pressed={view === "active"}
          onClick={() => setView("active")}
        >
          Active
        </button>
        <button
          className="category-view-option"
          type="button"
          aria-pressed={view === "archived"}
          onClick={() => setView("archived")}
        >
          Archived
        </button>
      </div>

      {notice && (
        <p className="category-notice" role="status">
          {notice}
        </p>
      )}

      {state.status === "loading" && (
        <p className="category-loading" role="status">
          Loading products…
        </p>
      )}

      {state.status === "error" && (
        <div className="category-error" role="alert">
          <p>We couldn’t load this category’s products.</p>
          <button
            className="text-button strong"
            type="button"
            onClick={() => setReloadToken((value) => value + 1)}
          >
            Try again
          </button>
        </div>
      )}

      {state.status === "success" &&
        state.products.length === 0 &&
        (view === "archived" ? (
          <div className="category-empty">
            <p>No archived products.</p>
          </div>
        ) : (
          <div className="category-empty">
            <p>No products yet. Add your first product.</p>
            <button
              className="primary-button category-empty-action"
              type="button"
              onClick={() => setFormOpen(true)}
            >
              Add your first product
            </button>
          </div>
        ))}

      {state.status === "success" && state.products.length > 0 && (
        <ul className="product-list" aria-label="Products">
          {state.products.map((product) => (
            <li key={product.id}>
              <Link className="product-row" to={`/product/${product.id}`}>
                <span className="product-row-main">
                  <span className="product-name">{product.name}</span>
                  {product.is_archived && (
                    <span className="archived-badge">Archived</span>
                  )}
                </span>
                <span className="product-stock">
                  {formatStock(product.balance, product.dimension)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {formOpen && (
        <AddProductForm
          categorySlug={category.slug}
          categoryName={category.name}
          onClose={() => setFormOpen(false)}
          onCreated={handleCreated}
        />
      )}
    </section>
  );
}
