import { useEffect, useState } from "react";
import { Link } from "react-router";
import { CategoryIcon } from "../components/CategoryIcon";
import { CATEGORIES } from "../lib/categories";
import { formatINR } from "../lib/format";
import { supabase } from "../lib/supabase";

type Spending = {
  total_paise: number;
  month_start: string;
  month_end: string;
};

type SpendingState =
  | { status: "loading" }
  | { status: "success"; spending: Spending }
  | { status: "error" };

const monthFormatter = new Intl.DateTimeFormat("en-IN", {
  month: "long",
  timeZone: "Asia/Kolkata",
});

export function Home() {
  const [state, setState] = useState<SpendingState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadSpending() {
      setState({ status: "loading" });

      if (!supabase) {
        if (!cancelled) {
          setState({ status: "error" });
        }
        return;
      }

      try {
        const { data, error } = await supabase.rpc("home_month_spending");
        if (cancelled) return;

        const row = data?.[0];
        if (error || !row) {
          setState({ status: "error" });
          return;
        }

        setState({ status: "success", spending: row });
      } catch {
        if (!cancelled) {
          setState({ status: "error" });
        }
      }
    }

    loadSpending();

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  return (
    <div className="home">
      <h1 className="visually-hidden">Home</h1>

      <section className="home-spending" aria-labelledby="home-spending-title">
        <p className="home-spending-label" id="home-spending-title">
          {state.status === "success"
            ? `This month · ${monthFormatter.format(new Date(state.spending.month_start))}`
            : "This month"}
        </p>

        {state.status === "loading" && (
          <p className="home-spending-loading" role="status">
            Loading this month’s spending…
          </p>
        )}

        {state.status === "error" && (
          <div className="home-spending-error" role="alert">
            <p>We couldn’t load this month’s spending.</p>
            <button
              className="text-button strong"
              type="button"
              onClick={() => setAttempt((value) => value + 1)}
            >
              Try again
            </button>
          </div>
        )}

        {state.status === "success" && (
          <p className="home-spending-total">{formatINR(state.spending.total_paise)}</p>
        )}
      </section>

      <section aria-labelledby="home-categories-title">
        <h2 className="home-section-title" id="home-categories-title">
          Your household
        </h2>
        <ul className="home-categories" aria-label="Product categories" role="list">
          {CATEGORIES.map((category) => (
            <li key={category.slug}>
              <Link className="home-category-card" to={`/category/${category.slug}`}>
                <CategoryIcon category={category} />
                <span className="home-category-name">{category.name}</span>
                <span className="home-category-chevron" aria-hidden="true">
                  <ChevronIcon />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {state.status === "success" && state.spending.total_paise === 0 && (
        <p className="home-empty-state">
          Your inventory starts empty. Add your first product soon.
        </p>
      )}
    </div>
  );
}

function ChevronIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m9 5 7 7-7 7" />
    </svg>
  );
}
