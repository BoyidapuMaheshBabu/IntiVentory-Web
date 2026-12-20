// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { MemoryRouter, Route, Routes, useParams } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ProductDetail } from "../src/pages/ProductDetail";

const {
  fromMock,
  productSelectMock,
  productEqMock,
  productSingleMock,
  activitySelectMock,
  activityEqMock,
  activityOrderMock,
} = vi.hoisted(() => ({
  fromMock: vi.fn(),
  productSelectMock: vi.fn(),
  productEqMock: vi.fn(),
  productSingleMock: vi.fn(),
  activitySelectMock: vi.fn(),
  activityEqMock: vi.fn(),
  activityOrderMock: vi.fn(),
}));

vi.mock("../src/lib/supabase", () => ({
  isSupabaseConfigured: true,
  supabase: { from: fromMock },
}));

type ProductRow = {
  id: string;
  name: string;
  name_key: string;
  category: string;
  dimension: string;
  unit: string;
  balance: number;
  is_archived: boolean;
  owner_id: string;
  created_at: string;
  updated_at: string;
};

type ActivityRow = {
  id: string;
  owner_id: string;
  product_id: string;
  kind: "purchase" | "consume";
  quantity_base: number;
  unit_entered: string;
  amount_paise: number | null;
  created_at: string;
};

type ProductQueryResult = {
  data: ProductRow | null;
  error: { code?: string; message: string } | null;
};

type ActivitiesQueryResult = {
  data: ActivityRow[] | null;
  error: { message: string } | null;
};

function product(
  overrides: Partial<ProductRow> & Pick<ProductRow, "id" | "name">,
): ProductRow {
  return {
    name_key: overrides.name.toLowerCase(),
    category: "food_kitchen",
    dimension: "mass",
    unit: "g",
    balance: 0,
    is_archived: false,
    owner_id: "owner-1",
    created_at: "2026-12-18T00:00:00+05:30",
    updated_at: "2026-12-18T00:00:00+05:30",
    ...overrides,
  };
}

function activity(
  overrides: Partial<ActivityRow> &
    Pick<ActivityRow, "id" | "kind" | "quantity_base">,
): ActivityRow {
  return {
    owner_id: "owner-1",
    product_id: "p1",
    unit_entered: "g",
    amount_paise: overrides.kind === "purchase" ? 0 : null,
    created_at: "2026-12-18T10:00:00+05:30",
    ...overrides,
  };
}

function mockDetail(
  productResult: ProductQueryResult,
  activitiesResult: ActivitiesQueryResult,
) {
  productSingleMock.mockResolvedValue(productResult);
  activityOrderMock.mockResolvedValue(activitiesResult);
}

function mockMixedHistory() {
  mockDetail(
    { data: product({ id: "p1", name: "Rice", balance: 2000 }), error: null },
    {
      data: [
        activity({
          id: "a3",
          kind: "consume",
          quantity_base: 500,
          amount_paise: null,
          created_at: "2026-12-18T20:15:00.000Z",
        }),
        activity({
          id: "a2",
          kind: "purchase",
          quantity_base: 1500,
          amount_paise: 12000,
          created_at: "2026-12-17T08:45:00.000Z",
        }),
        activity({
          id: "a1",
          kind: "purchase",
          quantity_base: 1000,
          amount_paise: 5000,
          created_at: "2026-12-16T10:00:00.000Z",
        }),
      ],
      error: null,
    },
  );
}

function CategoryProbe() {
  const { categoryId } = useParams<{ categoryId: string }>();

  return <p>Category {categoryId}</p>;
}

function renderDetail(productId = "p1") {
  return render(
    <MemoryRouter initialEntries={[`/product/${productId}`]}>
      <Routes>
        <Route path="/" element={<p>Home screen</p>} />
        <Route path="/product/:productId" element={<ProductDetail />} />
        <Route path="/category/:categoryId" element={<CategoryProbe />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  fromMock.mockReset();
  productSelectMock.mockReset();
  productEqMock.mockReset();
  productSingleMock.mockReset();
  activitySelectMock.mockReset();
  activityEqMock.mockReset();
  activityOrderMock.mockReset();

  productSelectMock.mockReturnValue({ eq: productEqMock });
  productEqMock.mockReturnValue({ single: productSingleMock });
  activitySelectMock.mockReturnValue({ eq: activityEqMock });
  activityEqMock.mockReturnValue({ order: activityOrderMock });
  fromMock.mockImplementation((table: string) => {
    if (table === "products") {
      return { select: productSelectMock };
    }
    if (table === "activities") {
      return { select: activitySelectMock };
    }
    throw new Error(`Unexpected table: ${table}`);
  });
});

afterEach(() => {
  cleanup();
});

describe("Product detail screen", () => {
  it("shows a loading indicator while product and history are in flight", () => {
    productSingleMock.mockReturnValue(new Promise<never>(() => {}));

    renderDetail();

    expect(screen.getByRole("status")).toHaveTextContent("Loading product…");
    expect(screen.queryByText("Product not found")).not.toBeInTheDocument();
    expect(screen.queryByText("No activity yet.")).not.toBeInTheDocument();
    expect(activityOrderMock).not.toHaveBeenCalled();
  });

  it("shows Product not found with a Back to Home link when the product query returns PGRST116", async () => {
    mockDetail(
      {
        data: null,
        error: {
          code: "PGRST116",
          message: "JSON object requested, multiple (or no) rows returned",
        },
      },
      { data: [], error: null },
    );

    renderDetail();

    expect(
      await screen.findByRole("heading", { name: "Product not found" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to Home" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(activityOrderMock).not.toHaveBeenCalled();
  });

  it("treats an empty product response as not found", async () => {
    mockDetail({ data: null, error: null }, { data: [], error: null });

    renderDetail();

    expect(
      await screen.findByRole("heading", { name: "Product not found" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to Home" })).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("renders product identity with canonical category, dimension label, and base unit", async () => {
    mockDetail(
      {
        data: product({
          id: "p1",
          name: "Rice",
          category: "food_kitchen",
          dimension: "mass",
          balance: 500,
        }),
        error: null,
      },
      { data: [], error: null },
    );

    renderDetail();

    expect(
      await screen.findByRole("heading", { name: "Rice" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Food & Kitchen")).toBeInTheDocument();
    expect(screen.getByText("Dimension")).toBeInTheDocument();
    expect(screen.getByText("Mass")).toBeInTheDocument();
    expect(screen.getByText("Base unit")).toBeInTheDocument();
    expect(screen.getByText("g")).toBeInTheDocument();

    expect(productSelectMock).toHaveBeenCalledWith("*");
    expect(productEqMock).toHaveBeenCalledWith("id", "p1");
    expect(productSingleMock).toHaveBeenCalledTimes(1);
    expect(productEqMock).not.toHaveBeenCalledWith(
      "owner_id",
      expect.anything(),
    );
    expect(activitySelectMock).toHaveBeenCalledWith("*");
    expect(activityEqMock).toHaveBeenCalledWith("product_id", "p1");
    expect(activityEqMock).not.toHaveBeenCalledWith(
      "owner_id",
      expect.anything(),
    );
    expect(activityOrderMock).toHaveBeenCalledWith("created_at", {
      ascending: false,
    });
    expect(fromMock).toHaveBeenCalledWith("products");
    expect(fromMock).toHaveBeenCalledWith("activities");
  });

  it.each([
    { dimension: "mass", unit: "g", balance: 1500, expected: "1.5 kg" },
    { dimension: "mass", unit: "g", balance: 500, expected: "500 g" },
    { dimension: "count", unit: "units", balance: 3, expected: "3 Units" },
  ])(
    "formats stock for a $dimension balance of $balance as $expected",
    async ({ dimension, unit, balance, expected }) => {
      mockDetail(
        {
          data: product({
            id: "p1",
            name: "Item",
            dimension,
            unit,
            balance,
          }),
          error: null,
        },
        { data: [], error: null },
      );

      renderDetail();

      expect(await screen.findByText(expected)).toBeInTheDocument();
    },
  );

  it("totals purchase spending from purchase activities only, including ₹0 purchases", async () => {
    mockDetail(
      { data: product({ id: "p1", name: "Rice", balance: 1700 }), error: null },
      {
        data: [
          activity({
            id: "a4",
            kind: "purchase",
            quantity_base: 250,
            amount_paise: 12550,
            created_at: "2026-12-18T12:00:00+05:30",
          }),
          activity({
            id: "a3",
            kind: "consume",
            quantity_base: 100,
            amount_paise: null,
            created_at: "2026-12-18T11:00:00+05:30",
          }),
          activity({
            id: "a2",
            kind: "purchase",
            quantity_base: 1000,
            amount_paise: 0,
            created_at: "2026-12-18T10:00:00+05:30",
          }),
          activity({
            id: "a1",
            kind: "purchase",
            quantity_base: 500,
            amount_paise: 50000,
            created_at: "2026-12-18T09:00:00+05:30",
          }),
        ],
        error: null,
      },
    );

    renderDetail();

    expect(await screen.findByText("₹625.50")).toBeInTheDocument();
    expect(screen.getByText("Total purchase spending")).toBeInTheDocument();
    expect(screen.getByText("1.7 kg")).toBeInTheDocument();
  });

  it("shows the empty-history message with stock and ₹0 total when there are no activities", async () => {
    mockDetail(
      {
        data: product({ id: "p1", name: "Rice", balance: 500 }),
        error: null,
      },
      { data: [], error: null },
    );

    renderDetail();

    expect(await screen.findByText("No activity yet.")).toBeInTheDocument();
    expect(screen.getByText("500 g")).toBeInTheDocument();
    expect(screen.getByText("₹0")).toBeInTheDocument();
    expect(
      screen.queryByRole("list", { name: "Activity history" }),
    ).not.toBeInTheDocument();
  });

  it("renders combined chronological history newest first with purchase and consume details", async () => {
    mockDetail(
      { data: product({ id: "p1", name: "Rice", balance: 3000 }), error: null },
      {
        data: [
          activity({
            id: "a3",
            kind: "consume",
            quantity_base: 500,
            amount_paise: null,
            created_at: "2026-12-18T20:15:00.000Z",
          }),
          activity({
            id: "a2",
            kind: "purchase",
            quantity_base: 1500,
            amount_paise: 12000,
            created_at: "2026-12-17T08:45:00.000Z",
          }),
          activity({
            id: "a1",
            kind: "purchase",
            quantity_base: 2000,
            amount_paise: 0,
            created_at: "2026-12-16T10:00:00.000Z",
          }),
        ],
        error: null,
      },
    );

    renderDetail();

    const list = await screen.findByRole("list", {
      name: "Activity history",
    });
    const rows = within(list).getAllByRole("listitem");

    expect(rows).toHaveLength(3);

    expect(within(rows[0]).getByText("Consume")).toBeInTheDocument();
    expect(within(rows[0]).getByText("-500 g")).toBeInTheDocument();
    expect(
      within(rows[0]).getByText("19 Dec 2026, 1:45 am"),
    ).toBeInTheDocument();
    expect(within(rows[0]).queryByText(/₹/)).not.toBeInTheDocument();

    expect(within(rows[1]).getByText("Purchase")).toBeInTheDocument();
    expect(within(rows[1]).getByText("+1.5 kg")).toBeInTheDocument();
    expect(within(rows[1]).getByText("₹120")).toBeInTheDocument();
    expect(
      within(rows[1]).getByText("17 Dec 2026, 2:15 pm"),
    ).toBeInTheDocument();

    expect(within(rows[2]).getByText("Purchase")).toBeInTheDocument();
    expect(within(rows[2]).getByText("+2 kg")).toBeInTheDocument();
    expect(within(rows[2]).getByText("₹0")).toBeInTheDocument();
    expect(
      within(rows[2]).getByText("16 Dec 2026, 3:30 pm"),
    ).toBeInTheDocument();

    expect(activityOrderMock).toHaveBeenCalledWith("created_at", {
      ascending: false,
    });
  });

  it("links back to the product's category", async () => {
    mockDetail(
      {
        data: product({
          id: "p1",
          name: "Soap",
          category: "home_care_cleaning",
          dimension: "count",
          unit: "units",
          balance: 3,
        }),
        error: null,
      },
      { data: [], error: null },
    );

    renderDetail();

    const backLink = await screen.findByRole("link", {
      name: /Back to Home Care & Cleaning/,
    });
    expect(backLink).toHaveAttribute("href", "/category/home_care_cleaning");

    fireEvent.click(backLink);

    expect(
      await screen.findByText("Category home_care_cleaning"),
    ).toBeInTheDocument();
  });

  it("shows an error and retries when the product query fails", async () => {
    productSingleMock
      .mockResolvedValueOnce({
        data: null,
        error: { message: "network unavailable" },
      })
      .mockResolvedValueOnce({
        data: product({ id: "p1", name: "Rice", balance: 500 }),
        error: null,
      });
    activityOrderMock.mockResolvedValue({ data: [], error: null });

    renderDetail();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn’t load this product.",
    );
    expect(screen.queryByText("No activity yet.")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(
      await screen.findByRole("heading", { name: "Rice" }),
    ).toBeInTheDocument();
    expect(screen.getByText("No activity yet.")).toBeInTheDocument();
    expect(productSingleMock).toHaveBeenCalledTimes(2);
  });

  it("shows an error and retries when the history query fails", async () => {
    productSingleMock.mockResolvedValue({
      data: product({ id: "p1", name: "Rice", balance: 500 }),
      error: null,
    });
    activityOrderMock
      .mockResolvedValueOnce({
        data: null,
        error: { message: "network unavailable" },
      })
      .mockResolvedValueOnce({ data: [], error: null });

    renderDetail();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn’t load this product.",
    );

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByText("No activity yet.")).toBeInTheDocument();
    expect(activityOrderMock).toHaveBeenCalledTimes(2);
  });
});

describe("History filter", () => {
  it("defaults to All and shows both purchase and consume rows", async () => {
    mockMixedHistory();

    renderDetail();

    const list = await screen.findByRole("list", {
      name: "Activity history",
    });
    const rows = within(list).getAllByRole("listitem");

    expect(rows).toHaveLength(3);
    expect(within(list).getByText("Consume")).toBeInTheDocument();
    expect(within(list).getAllByText("Purchase")).toHaveLength(2);
    expect(
      screen.getByRole("group", { name: "Filter history" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Purchases" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(screen.getByRole("button", { name: "Consumes" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("shows only purchase rows when Purchases is selected", async () => {
    mockMixedHistory();

    renderDetail();

    await screen.findByRole("list", { name: "Activity history" });
    fireEvent.click(screen.getByRole("button", { name: "Purchases" }));

    const list = screen.getByRole("list", { name: "Activity history" });
    const rows = within(list).getAllByRole("listitem");

    expect(rows).toHaveLength(2);
    for (const row of rows) {
      expect(within(row).getByText("Purchase")).toBeInTheDocument();
      expect(within(row).queryByText("Consume")).not.toBeInTheDocument();
    }
    expect(screen.getByRole("button", { name: "Purchases" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(screen.getByRole("button", { name: "Consumes" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(fromMock).toHaveBeenCalledTimes(2);
    expect(activityOrderMock).toHaveBeenCalledTimes(1);
    expect(productSingleMock).toHaveBeenCalledTimes(1);
  });

  it("shows only consume rows when Consumes is selected", async () => {
    mockMixedHistory();

    renderDetail();

    await screen.findByRole("list", { name: "Activity history" });
    fireEvent.click(screen.getByRole("button", { name: "Consumes" }));

    const list = screen.getByRole("list", { name: "Activity history" });
    const rows = within(list).getAllByRole("listitem");

    expect(rows).toHaveLength(1);
    expect(within(rows[0]).getByText("Consume")).toBeInTheDocument();
    expect(within(rows[0]).getByText("-500 g")).toBeInTheDocument();
    expect(within(rows[0]).queryByText(/₹/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Consumes" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(fromMock).toHaveBeenCalledTimes(2);
    expect(activityOrderMock).toHaveBeenCalledTimes(1);
  });

  it("restores both kinds when returning to All", async () => {
    mockMixedHistory();

    renderDetail();

    await screen.findByRole("list", { name: "Activity history" });
    fireEvent.click(screen.getByRole("button", { name: "Purchases" }));
    expect(
      within(
        screen.getByRole("list", { name: "Activity history" }),
      ).getAllByRole("listitem"),
    ).toHaveLength(2);

    fireEvent.click(screen.getByRole("button", { name: "Consumes" }));
    expect(
      within(
        screen.getByRole("list", { name: "Activity history" }),
      ).getAllByRole("listitem"),
    ).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "All" }));
    const list = screen.getByRole("list", { name: "Activity history" });
    const rows = within(list).getAllByRole("listitem");

    expect(rows).toHaveLength(3);
    expect(within(list).getByText("Consume")).toBeInTheDocument();
    expect(within(list).getAllByText("Purchase")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("shows a filter-specific empty message when the selected filter has no rows", async () => {
    mockDetail(
      { data: product({ id: "p1", name: "Rice", balance: 1500 }), error: null },
      {
        data: [
          activity({
            id: "a1",
            kind: "purchase",
            quantity_base: 1500,
            amount_paise: 12000,
            created_at: "2026-12-17T08:45:00.000Z",
          }),
        ],
        error: null,
      },
    );

    renderDetail();

    await screen.findByRole("list", { name: "Activity history" });
    fireEvent.click(screen.getByRole("button", { name: "Consumes" }));

    expect(screen.getByText("No consume activity yet.")).toBeInTheDocument();
    expect(screen.queryByText("No activity yet.")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("list", { name: "Activity history" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("group", { name: "Filter history" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Consumes" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    fireEvent.click(screen.getByRole("button", { name: "Purchases" }));
    expect(
      within(
        screen.getByRole("list", { name: "Activity history" }),
      ).getAllByRole("listitem"),
    ).toHaveLength(1);
    expect(
      screen.queryByText("No consume activity yet."),
    ).not.toBeInTheDocument();
  });

  it("keeps stock and total purchase spending visible and unchanged while filtering", async () => {
    mockMixedHistory();

    renderDetail();

    await screen.findByRole("list", { name: "Activity history" });
    expect(screen.getByText("2 kg")).toBeInTheDocument();
    expect(screen.getByText("₹170")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Purchases" }));
    expect(screen.getByText("2 kg")).toBeInTheDocument();
    expect(screen.getByText("₹170")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Consumes" }));
    expect(screen.getByText("2 kg")).toBeInTheDocument();
    expect(screen.getByText("₹170")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "All" }));
    expect(screen.getByText("2 kg")).toBeInTheDocument();
    expect(screen.getByText("₹170")).toBeInTheDocument();
    expect(fromMock).toHaveBeenCalledTimes(2);
    expect(activityOrderMock).toHaveBeenCalledTimes(1);
  });
});
