// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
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
  rpcMock,
} = vi.hoisted(() => ({
  fromMock: vi.fn(),
  productSelectMock: vi.fn(),
  productEqMock: vi.fn(),
  productSingleMock: vi.fn(),
  activitySelectMock: vi.fn(),
  activityEqMock: vi.fn(),
  activityOrderMock: vi.fn(),
  rpcMock: vi.fn(),
}));

vi.mock("../src/lib/supabase", () => ({
  isSupabaseConfigured: true,
  supabase: { from: fromMock, rpc: rpcMock },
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
  rpcMock.mockReset();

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

  it("renders product identity with canonical category and dimension label, without a base unit badge", async () => {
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
    expect(screen.queryByText("Base unit")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Purchase" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Consume" })).toBeInTheDocument();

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

describe("Stock actions", () => {
  async function openAction(name: "Purchase" | "Consume") {
    fireEvent.click(screen.getByRole("button", { name }));

    return screen.findByRole("dialog", {
      name: name === "Purchase" ? "Purchase stock" : "Consume stock",
    });
  }

  function fillField(
    dialog: HTMLElement,
    label: string,
    value: string,
  ) {
    fireEvent.change(within(dialog).getByLabelText(label), {
      target: { value },
    });
  }

  it("shows Purchase and Consume buttons and removes the Base unit badge", async () => {
    mockDetail(
      {
        data: product({ id: "p1", name: "Rice", balance: 500 }),
        error: null,
      },
      { data: [], error: null },
    );

    renderDetail();

    expect(
      await screen.findByRole("heading", { name: "Rice" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Purchase" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Consume" })).toBeInTheDocument();
    expect(screen.queryByText("Base unit")).not.toBeInTheDocument();
    expect(screen.getByText("Food & Kitchen")).toBeInTheDocument();
    expect(screen.getByText("Mass")).toBeInTheDocument();
  });

  it("opens the Purchase form with product context, quantity, unit picker, and amount", async () => {
    mockDetail(
      {
        data: product({ id: "p1", name: "Rice", balance: 0 }),
        error: null,
      },
      { data: [], error: null },
    );

    renderDetail();
    await screen.findByRole("heading", { name: "Rice" });

    const dialog = await openAction("Purchase");

    expect(within(dialog).getByText("Rice")).toBeInTheDocument();
    expect(within(dialog).getByText("Mass")).toBeInTheDocument();
    expect(within(dialog).getByLabelText("Quantity")).toHaveAttribute(
      "type",
      "number",
    );
    expect(within(dialog).getByLabelText("Quantity")).toHaveAttribute(
      "step",
      "any",
    );
    const unit = within(dialog).getByLabelText("Unit") as HTMLSelectElement;
    expect(unit.tagName).toBe("SELECT");
    expect(Array.from(unit.options).map((option) => option.value)).toEqual([
      "g",
      "kg",
    ]);
    expect(unit).toHaveValue("g");
    expect(within(dialog).getByLabelText("Amount spent in ₹")).toHaveAttribute(
      "step",
      "0.01",
    );
  });

  it("opens the Consume form without an amount field", async () => {
    mockDetail(
      {
        data: product({ id: "p1", name: "Rice", balance: 500 }),
        error: null,
      },
      { data: [], error: null },
    );

    renderDetail();
    await screen.findByRole("heading", { name: "Rice" });

    const dialog = await openAction("Consume");

    expect(within(dialog).getByText("Rice")).toBeInTheDocument();
    expect(within(dialog).getByText("Mass")).toBeInTheDocument();
    expect(within(dialog).getByLabelText("Quantity")).toBeInTheDocument();
    expect(within(dialog).getByLabelText("Unit")).toBeInTheDocument();
    expect(within(dialog).queryByLabelText(/amount/i)).not.toBeInTheDocument();
    expect(within(dialog).queryByText(/Amount spent/i)).not.toBeInTheDocument();
  });

  it.each([
    {
      dimension: "mass",
      unit: "g",
      label: "Mass",
      expectedUnits: ["g", "kg"],
      defaultUnit: "g",
    },
    {
      dimension: "liquid",
      unit: "ml",
      label: "Liquid",
      expectedUnits: ["ml", "L"],
      defaultUnit: "ml",
    },
    {
      dimension: "count",
      unit: "units",
      label: "Count",
      expectedUnits: ["units"],
      defaultUnit: "units",
    },
  ])(
    "filters unit options for $dimension products and defaults to the base unit",
    async ({ dimension, unit, label, expectedUnits, defaultUnit }) => {
      mockDetail(
        {
          data: product({
            id: "p1",
            name: "Item",
            dimension,
            unit,
            balance: 0,
          }),
          error: null,
        },
        { data: [], error: null },
      );

      renderDetail();
      await screen.findByRole("heading", { name: "Item" });

      const dialog = await openAction("Purchase");

      expect(within(dialog).getByText(label)).toBeInTheDocument();
      const select = within(dialog).getByLabelText("Unit") as HTMLSelectElement;
      expect(Array.from(select.options).map((option) => option.value)).toEqual(
        expectedUnits,
      );
      expect(select).toHaveValue(defaultUnit);
    },
  );

  it.each([
    { amount: "120.50", expectedPaise: 12050 },
    { amount: "0", expectedPaise: 0 },
  ])(
    "submits add_purchase with exact parameters for ₹$amount",
    async ({ amount, expectedPaise }) => {
      mockDetail(
        {
          data: product({ id: "p1", name: "Rice", balance: 0 }),
          error: null,
        },
        { data: [], error: null },
      );
      rpcMock.mockResolvedValue({ data: [], error: null });

      renderDetail();
      await screen.findByRole("heading", { name: "Rice" });

      const dialog = await openAction("Purchase");
      fillField(dialog, "Quantity", "2");
      fillField(dialog, "Unit", "kg");
      fillField(dialog, "Amount spent in ₹", amount);
      fireEvent.click(
        within(dialog).getByRole("button", { name: "Record purchase" }),
      );

      await waitFor(() =>
        expect(rpcMock).toHaveBeenCalledWith("add_purchase", {
          p_product_id: "p1",
          p_quantity: 2,
          p_unit: "kg",
          p_amount_paise: expectedPaise,
        }),
      );
      expect(rpcMock).toHaveBeenCalledTimes(1);
      await waitFor(() =>
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
      );
    },
  );

  it("submits consume with exact parameters and no amount parameter", async () => {
    mockDetail(
      {
        data: product({ id: "p1", name: "Rice", balance: 1500 }),
        error: null,
      },
      { data: [], error: null },
    );
    rpcMock.mockResolvedValue({ data: [], error: null });

    renderDetail();
    await screen.findByRole("heading", { name: "Rice" });

    const dialog = await openAction("Consume");
    fillField(dialog, "Quantity", "500");
    fillField(dialog, "Unit", "g");
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Record consumption" }),
    );

    await waitFor(() =>
      expect(rpcMock).toHaveBeenCalledWith("consume", {
        p_product_id: "p1",
        p_quantity: 500,
        p_unit: "g",
      }),
    );
    expect(rpcMock).toHaveBeenCalledTimes(1);
    expect(rpcMock.mock.calls[0][1]).not.toHaveProperty("p_amount_paise");
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it.each([
    {
      action: "Purchase" as const,
      submitLabel: "Record purchase",
      quantity: "0",
    },
    {
      action: "Consume" as const,
      submitLabel: "Record consumption",
      quantity: "-1",
    },
  ])(
    "rejects quantity <= 0 on $action without calling the RPC",
    async ({ action, submitLabel, quantity }) => {
      mockDetail(
        {
          data: product({ id: "p1", name: "Rice", balance: 500 }),
          error: null,
        },
        { data: [], error: null },
      );

      renderDetail();
      await screen.findByRole("heading", { name: "Rice" });

      const dialog = await openAction(action);
      fillField(dialog, "Quantity", quantity);
      if (action === "Purchase") {
        fillField(dialog, "Amount spent in ₹", "10");
      }
      fireEvent.click(within(dialog).getByRole("button", { name: submitLabel }));

      expect(
        within(dialog).getByText("Quantity must be greater than zero."),
      ).toBeInTheDocument();
      expect(rpcMock).not.toHaveBeenCalled();
      expect(screen.getByRole("dialog")).toBeInTheDocument();
    },
  );

  it("rejects fractional base quantities and does not call the RPC", async () => {
    mockDetail(
      {
        data: product({ id: "p1", name: "Rice", balance: 0 }),
        error: null,
      },
      { data: [], error: null },
    );

    renderDetail();
    await screen.findByRole("heading", { name: "Rice" });

    const dialog = await openAction("Purchase");
    fillField(dialog, "Quantity", "0.5");
    fillField(dialog, "Amount spent in ₹", "10");
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Record purchase" }),
    );

    expect(
      within(dialog).getByText(
        "Quantity cannot be represented in base units.",
      ),
    ).toBeInTheDocument();
    expect(rpcMock).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("accepts 0.5 kg and sends 0.5 with unit kg", async () => {
    mockDetail(
      {
        data: product({ id: "p1", name: "Rice", balance: 0 }),
        error: null,
      },
      { data: [], error: null },
    );
    rpcMock.mockResolvedValue({ data: [], error: null });

    renderDetail();
    await screen.findByRole("heading", { name: "Rice" });

    const dialog = await openAction("Purchase");
    fillField(dialog, "Quantity", "0.5");
    fillField(dialog, "Unit", "kg");
    fillField(dialog, "Amount spent in ₹", "10");
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Record purchase" }),
    );

    await waitFor(() =>
      expect(rpcMock).toHaveBeenCalledWith("add_purchase", {
        p_product_id: "p1",
        p_quantity: 0.5,
        p_unit: "kg",
        p_amount_paise: 1000,
      }),
    );
    expect(rpcMock).toHaveBeenCalledTimes(1);
  });

  it.each([
    {
      amount: "-1",
      message: "Amount must be zero or more.",
    },
    {
      amount: "10.999",
      message: "Enter an amount with up to 2 decimal places.",
    },
  ])(
    "rejects invalid purchase amount $amount without calling the RPC",
    async ({ amount, message }) => {
      mockDetail(
        {
          data: product({ id: "p1", name: "Rice", balance: 0 }),
          error: null,
        },
        { data: [], error: null },
      );

      renderDetail();
      await screen.findByRole("heading", { name: "Rice" });

      const dialog = await openAction("Purchase");
      fillField(dialog, "Quantity", "1");
      fillField(dialog, "Amount spent in ₹", amount);
      fireEvent.click(
        within(dialog).getByRole("button", { name: "Record purchase" }),
      );

      expect(within(dialog).getByText(message)).toBeInTheDocument();
      expect(rpcMock).not.toHaveBeenCalled();
      expect(screen.getByRole("dialog")).toBeInTheDocument();
    },
  );

  it("accepts a ₹0 purchase amount and sends 0 paise", async () => {
    mockDetail(
      {
        data: product({ id: "p1", name: "Rice", balance: 0 }),
        error: null,
      },
      { data: [], error: null },
    );
    rpcMock.mockResolvedValue({ data: [], error: null });

    renderDetail();
    await screen.findByRole("heading", { name: "Rice" });

    const dialog = await openAction("Purchase");
    fillField(dialog, "Quantity", "1");
    fillField(dialog, "Amount spent in ₹", "0");
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Record purchase" }),
    );

    await waitFor(() =>
      expect(rpcMock).toHaveBeenCalledWith("add_purchase", {
        p_product_id: "p1",
        p_quantity: 1,
        p_unit: "g",
        p_amount_paise: 0,
      }),
    );
    expect(rpcMock).toHaveBeenCalledTimes(1);
  });

  it("shows a red insufficient-stock alert on consume and leaves stock and form unchanged", async () => {
    mockDetail(
      {
        data: product({ id: "p1", name: "Rice", balance: 1500 }),
        error: null,
      },
      {
        data: [
          activity({
            id: "a1",
            kind: "purchase",
            quantity_base: 1500,
            amount_paise: 50000,
          }),
        ],
        error: null,
      },
    );
    rpcMock.mockResolvedValue({
      data: null,
      error: { message: "insufficient stock" },
    });

    renderDetail();
    await screen.findByRole("heading", { name: "Rice" });
    expect(screen.getByText("1.5 kg")).toBeInTheDocument();

    const dialog = await openAction("Consume");
    fillField(dialog, "Quantity", "9999");
    fillField(dialog, "Unit", "kg");
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Record consumption" }),
    );

    await waitFor(() => expect(rpcMock).toHaveBeenCalledTimes(1));
    const alert = await within(dialog).findByRole("alert");
    expect(alert).toHaveTextContent(
      "Not enough stock available to consume this quantity.",
    );
    expect(alert).toHaveClass("stock-action-insufficient");
    expect(screen.getByRole("dialog", { name: "Consume stock" })).toBeInTheDocument();
    expect(screen.getByText("1.5 kg")).toBeInTheDocument();
    expect(screen.queryByText("Consume recorded.")).not.toBeInTheDocument();
    expect(productSingleMock).toHaveBeenCalledTimes(1);
    expect(activityOrderMock).toHaveBeenCalledTimes(1);
  });

  it("shows a visible error and keeps the form open when the purchase RPC fails", async () => {
    mockDetail(
      {
        data: product({ id: "p1", name: "Rice", balance: 0 }),
        error: null,
      },
      { data: [], error: null },
    );
    rpcMock.mockResolvedValue({
      data: null,
      error: { message: "network unavailable" },
    });

    renderDetail();
    await screen.findByRole("heading", { name: "Rice" });

    const dialog = await openAction("Purchase");
    fillField(dialog, "Quantity", "1");
    fillField(dialog, "Amount spent in ₹", "10");
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Record purchase" }),
    );

    const alert = await within(dialog).findByRole("alert");
    expect(alert).toHaveTextContent(
      "We couldn’t record this purchase. Please try again.",
    );
    expect(alert).not.toHaveClass("stock-action-insufficient");
    expect(screen.getByRole("dialog", { name: "Purchase stock" })).toBeInTheDocument();
    expect(productSingleMock).toHaveBeenCalledTimes(1);
    expect(activityOrderMock).toHaveBeenCalledTimes(1);
  });

  it("closes the form, confirms success, and refreshes product and history after purchase", async () => {
    productSingleMock
      .mockResolvedValueOnce({
        data: product({ id: "p1", name: "Rice", balance: 0 }),
        error: null,
      })
      .mockResolvedValueOnce({
        data: product({ id: "p1", name: "Rice", balance: 2000 }),
        error: null,
      });
    activityOrderMock
      .mockResolvedValueOnce({ data: [], error: null })
      .mockResolvedValueOnce({
        data: [
          activity({
            id: "a1",
            kind: "purchase",
            quantity_base: 2000,
            unit_entered: "kg",
            amount_paise: 50000,
            created_at: "2026-12-21T10:00:00+05:30",
          }),
        ],
        error: null,
      });
    rpcMock.mockResolvedValue({ data: [], error: null });

    renderDetail();
    await screen.findByRole("heading", { name: "Rice" });
    expect(screen.getByText("No activity yet.")).toBeInTheDocument();

    const dialog = await openAction("Purchase");
    fillField(dialog, "Quantity", "2");
    fillField(dialog, "Unit", "kg");
    fillField(dialog, "Amount spent in ₹", "500");
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Record purchase" }),
    );

    await waitFor(() => expect(rpcMock).toHaveBeenCalledTimes(1));
    expect(await screen.findByText("Purchase recorded.")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    expect(await screen.findByText("2 kg")).toBeInTheDocument();
    const stockCard = screen.getByText("Current stock").closest("section");
    expect(stockCard).not.toBeNull();
    expect(within(stockCard as HTMLElement).getByText("2 kg")).toBeInTheDocument();

    const spendingCard = screen
      .getByText("Total purchase spending")
      .closest("section");
    expect(spendingCard).not.toBeNull();
    expect(
      within(spendingCard as HTMLElement).getByText("₹500"),
    ).toBeInTheDocument();

    const list = screen.getByRole("list", { name: "Activity history" });
    expect(within(list).getByText("+2 kg")).toBeInTheDocument();
    expect(within(list).getByText("₹500")).toBeInTheDocument();
    expect(productSingleMock).toHaveBeenCalledTimes(2);
    expect(activityOrderMock).toHaveBeenCalledTimes(2);
    expect(fromMock).toHaveBeenCalledTimes(4);
  });

  it("closes the form without calling the RPC when Cancel is clicked", async () => {
    mockDetail(
      {
        data: product({ id: "p1", name: "Rice", balance: 0 }),
        error: null,
      },
      { data: [], error: null },
    );

    renderDetail();
    await screen.findByRole("heading", { name: "Rice" });

    const dialog = await openAction("Purchase");
    fillField(dialog, "Quantity", "1");
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(rpcMock).not.toHaveBeenCalled();
    expect(productSingleMock).toHaveBeenCalledTimes(1);
    expect(activityOrderMock).toHaveBeenCalledTimes(1);
  });
});

describe("Product lifecycle", () => {
  function mockProduct(
    overrides: Partial<ProductRow> = {},
    activities: ActivityRow[] = [],
  ) {
    mockDetail(
      {
        data: product({ id: "p1", name: "Rice", ...overrides }),
        error: null,
      },
      { data: activities, error: null },
    );
  }

  it("shows Archive and Delete for an active product and no Restore", async () => {
    mockProduct();

    renderDetail();
    await screen.findByRole("heading", { name: "Rice" });

    expect(screen.getByRole("button", { name: "Archive" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Restore" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText("Archived")).not.toBeInTheDocument();
  });

  it("shows Restore and Delete with an Archived badge for an archived product", async () => {
    mockProduct({ is_archived: true, balance: 500 });

    renderDetail();
    await screen.findByRole("heading", { name: "Rice" });

    expect(screen.getByText("Archived")).toHaveClass("archived-badge");
    expect(screen.getByRole("button", { name: "Restore" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Archive" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("500 g")).toBeInTheDocument();
    expect(screen.getByText("No activity yet.")).toBeInTheDocument();
  });

  it("disables Delete with a hint and does not call the RPC when history exists", async () => {
    mockProduct({}, [
      activity({
        id: "a1",
        kind: "purchase",
        quantity_base: 1000,
        amount_paise: 5000,
      }),
    ]);

    renderDetail();
    await screen.findByRole("heading", { name: "Rice" });

    const deleteButton = screen.getByRole("button", { name: "Delete" });
    expect(deleteButton).toBeDisabled();
    expect(
      screen.getByText("Cannot delete — this product has activity history."),
    ).toBeInTheDocument();

    fireEvent.click(deleteButton);

    expect(rpcMock).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("enables Delete when the product has zero activities", async () => {
    mockProduct();

    renderDetail();
    await screen.findByRole("heading", { name: "Rice" });

    expect(screen.getByRole("button", { name: "Delete" })).toBeEnabled();
    expect(
      screen.queryByText("Cannot delete — this product has activity history."),
    ).not.toBeInTheDocument();
  });

  it("opens the archive confirmation and calls archive_product with the exact parameter on confirm", async () => {
    mockProduct();
    rpcMock.mockResolvedValue({
      data: product({ id: "p1", name: "Rice", is_archived: true }),
      error: null,
    });

    renderDetail();
    await screen.findByRole("heading", { name: "Rice" });

    fireEvent.click(screen.getByRole("button", { name: "Archive" }));
    const dialog = await screen.findByRole("dialog", {
      name: "Archive product",
    });
    expect(
      within(dialog).getByText(
        "Archive this product? It will be hidden from the active list but its history stays intact. You can restore it later.",
      ),
    ).toBeInTheDocument();
    expect(rpcMock).not.toHaveBeenCalled();

    fireEvent.click(within(dialog).getByRole("button", { name: "Archive" }));

    await waitFor(() =>
      expect(rpcMock).toHaveBeenCalledWith("archive_product", {
        p_product_id: "p1",
      }),
    );
    expect(rpcMock).toHaveBeenCalledTimes(1);
  });

  it("closes the archive confirmation without calling the RPC when Cancel is clicked", async () => {
    mockProduct();

    renderDetail();
    await screen.findByRole("heading", { name: "Rice" });

    fireEvent.click(screen.getByRole("button", { name: "Archive" }));
    const dialog = await screen.findByRole("dialog", {
      name: "Archive product",
    });
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(rpcMock).not.toHaveBeenCalled();
    expect(screen.getByRole("heading", { name: "Rice" })).toBeInTheDocument();
  });

  it("calls restore_product directly without a confirmation and refreshes the detail", async () => {
    productSingleMock
      .mockResolvedValueOnce({
        data: product({ id: "p1", name: "Rice", is_archived: true }),
        error: null,
      })
      .mockResolvedValueOnce({
        data: product({ id: "p1", name: "Rice", is_archived: false }),
        error: null,
      });
    activityOrderMock.mockResolvedValue({ data: [], error: null });
    rpcMock.mockResolvedValue({
      data: product({ id: "p1", name: "Rice", is_archived: false }),
      error: null,
    });

    renderDetail();
    await screen.findByText("Archived");

    fireEvent.click(screen.getByRole("button", { name: "Restore" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await waitFor(() =>
      expect(rpcMock).toHaveBeenCalledWith("restore_product", {
        p_product_id: "p1",
      }),
    );
    expect(rpcMock).toHaveBeenCalledTimes(1);

    await waitFor(() =>
      expect(screen.queryByText("Archived")).not.toBeInTheDocument(),
    );
    expect(screen.getByRole("button", { name: "Archive" })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Restore" }),
    ).not.toBeInTheDocument();
    expect(productSingleMock).toHaveBeenCalledTimes(2);
  });

  it("opens the delete confirmation and calls delete_product_if_empty on confirm", async () => {
    mockProduct();
    rpcMock.mockResolvedValue({ data: null, error: null });

    renderDetail();
    await screen.findByRole("heading", { name: "Rice" });

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    const dialog = await screen.findByRole("dialog", {
      name: "Delete product",
    });
    expect(
      within(dialog).getByText(
        "Delete this product permanently? This cannot be undone.",
      ),
    ).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: "Delete" }));

    await waitFor(() =>
      expect(rpcMock).toHaveBeenCalledWith("delete_product_if_empty", {
        p_product_id: "p1",
      }),
    );
    expect(rpcMock).toHaveBeenCalledTimes(1);
  });

  it("closes the delete confirmation without calling the RPC when Cancel is clicked", async () => {
    mockProduct();

    renderDetail();
    await screen.findByRole("heading", { name: "Rice" });

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    const dialog = await screen.findByRole("dialog", {
      name: "Delete product",
    });
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(rpcMock).not.toHaveBeenCalled();
    expect(screen.getByRole("heading", { name: "Rice" })).toBeInTheDocument();
  });

  it("navigates to the category route after a successful archive", async () => {
    mockProduct();
    rpcMock.mockResolvedValue({
      data: product({ id: "p1", name: "Rice", is_archived: true }),
      error: null,
    });

    renderDetail();
    await screen.findByRole("heading", { name: "Rice" });

    fireEvent.click(screen.getByRole("button", { name: "Archive" }));
    const dialog = await screen.findByRole("dialog", {
      name: "Archive product",
    });
    fireEvent.click(within(dialog).getByRole("button", { name: "Archive" }));

    expect(await screen.findByText("Category food_kitchen")).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Rice" }),
    ).not.toBeInTheDocument();
  });

  it("navigates to the category route after a successful delete", async () => {
    mockProduct();
    rpcMock.mockResolvedValue({ data: null, error: null });

    renderDetail();
    await screen.findByRole("heading", { name: "Rice" });

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    const dialog = await screen.findByRole("dialog", {
      name: "Delete product",
    });
    fireEvent.click(within(dialog).getByRole("button", { name: "Delete" }));

    expect(await screen.findByText("Category food_kitchen")).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Rice" }),
    ).not.toBeInTheDocument();
  });

  it("shows a visible error near the actions and stays on the detail screen when a lifecycle RPC fails", async () => {
    mockProduct();
    rpcMock.mockResolvedValue({
      data: null,
      error: { message: "network unavailable" },
    });

    renderDetail();
    await screen.findByRole("heading", { name: "Rice" });

    fireEvent.click(screen.getByRole("button", { name: "Archive" }));
    const dialog = await screen.findByRole("dialog", {
      name: "Archive product",
    });
    fireEvent.click(within(dialog).getByRole("button", { name: "Archive" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn’t archive this product. Please try again.",
    );
    expect(screen.getByRole("heading", { name: "Rice" })).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(productSingleMock).toHaveBeenCalledTimes(1);
    expect(activityOrderMock).toHaveBeenCalledTimes(1);
  });
});
