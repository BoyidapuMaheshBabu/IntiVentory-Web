import { useState } from "react";
import { Link, Navigate, Route, Routes, useParams } from "react-router";
import appIcon from "../../docs/assets/intiventory-app-icon.svg";
import { useAuth } from "../context/AuthContext";
import { getCategory } from "../lib/categories";
import { Home } from "../pages/Home";

export function AppShell() {
  const { user, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    if (signingOut) return;

    setSigningOut(true);
    try {
      await signOut();
    } catch {
      // Keep the shell usable if sign-out fails; the button becomes active again.
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <Link className="app-brand" to="/" aria-label="IntiVentory home">
          <img src={appIcon} alt="" className="app-brand-icon" />
          <span className="app-brand-name">IntiVentory</span>
        </Link>

        <span className="app-user-email" title={user?.email ?? undefined}>
          {user?.email ?? "Signed in"}
        </span>

        <button
          className="app-signout"
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
        >
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
      </header>

      <main className="app-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/category/:categoryId" element={<CategoryPlaceholder />} />
          <Route path="/product/:productId" element={<ProductPlaceholder />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function CategoryPlaceholder() {
  const { categoryId } = useParams<{ categoryId: string }>();
  const category = getCategory(categoryId);

  return (
    <section className="placeholder-screen">
      <p className="placeholder-eyebrow">Category</p>
      <h1>{category?.name ?? "Category"}</h1>
      <p className="placeholder-copy">Coming in the next slice.</p>
    </section>
  );
}

function ProductPlaceholder() {
  return (
    <section className="placeholder-screen">
      <p className="placeholder-eyebrow">Product</p>
      <h1>Product details</h1>
      <p className="placeholder-copy">Coming in the next slice.</p>
    </section>
  );
}
