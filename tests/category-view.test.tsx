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
import { Category } from "../src/pages/Category";

const { fromMock, rpcMock } = vi.hoisted(() => ({
  fromMock: vi.fn(),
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

type ProductsResult = {
  data: ProductRow[] | null;
  error: { message: string } | null;
};

function mockProductsResult(result: ProductsResult) {
  const order = vi.fn().mockResolvedValue(result);
  const archivedEq = vi.fn(() => ({ order }));
  const categoryEq = vi.fn(() => ({ eq: archivedEq }));
  const select = vi.fn(() => ({ eq: categoryEq }));

  fromMock.mockReturnValue({ select });

  return { select, categoryEq, archivedEq, order };
}

function mockPendingProducts() {
  const order = vi.fn(() => new Promise<never>(() => {}));
  const archivedEq = vi.fn(() => ({ order }));
  const categoryEq = vi.fn(() => ({ eq: archivedEq }));
  const select = vi.fn(() => ({ eq: categoryEq }));

  fromMock.mockReturnValue({ select });

  return { select, categoryEq, archivedEq, order };
}

function mockProductsByArchive(results: {
  active: ProductsResult;
  archived: ProductsResult;
}) {
  const activeOrder = vi.fn().mockResolvedValue(results.active);
  const archivedOrder = vi.fn().mockResolvedValue(results.archived);
  const archivedEq = vi.fn((_column: string, archived: boolean) => ({
    order: archived ? archivedOrder : activeOrder,
  }));
  const categoryEq = vi.fn(() => ({ eq: archivedEq }));
  const select = vi.fn(() => ({ eq: categoryEq }));

  fromMock.mockReturnValue({ select });

  return { select, categoryEq, archivedEq, activeOrder, archivedOrder };
}

function ProductProbe() {
  const { productId } = useParams<{ productId: string }>();

  return <p>Product {productId}</p>;
}

function renderCategory(initialEntry = "/category/food_kitchen") {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/" element={<p>Home screen</p>} />
        <Route path="/category/:categoryId" element={<Category />} />
        <Route path="/product/:productId" element={<ProductProbe />} />
      </Routes>
    </MemoryRouter>,
  );
}

async function openAddForm() {
  fireEvent.click(screen.getByRole("button", { name: "Add product" }));

  return screen.findByRole("dialog", { name: "Add a product" });
}

function fillAddForm(
  dialog: HTMLElement,
  values: { name: string; dimension: string },
) {
  fireEvent.change(within(dialog).getByLabelText("Product name"), {
    target: { value: values.name },
  });
  fireEvent.click(within(dialog).getByRole("radio", { name: values.dimension }));
}

beforeEach(() => {
  fromMock.mockReset();
  rpcMock.mockReset();
});

afterEach(() => {
  cleanup();
});

describe("Category screen", () => {
  it("shows a loading indicator while products are in flight", () => {
    mockPendingProducts();

    renderCategory();

    expect(screen.getByRole("status")).toHaveTextContent("Loading products…");
    expect(
      screen.queryByText("No products yet. Add your first product."),
    ).not.toBeInTheDocument();
  });

  it("shows the empty state and the add button when a category has no products", async () => {
    mockProductsResult({ data: [], error: null });

    renderCategory();

    expect(
      await screen.findByText("No products yet. Add your first product."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Add your first product" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Add product" }),
    ).toBeInTheDocument();
  });

  it("lists products with names and V3-formatted stock for the URL category only", async () => {
    const query = mockProductsResult({
      data: [
        product({ id: "p1", name: "Rice", balance: 2000, dimension: "mass" }),
        product({ id: "p2", name: "Sugar", balance: 500, dimension: "mass" }),
        product({
          id: "p3",
          name: "Soap",
          balance: 3,
          dimension: "count",
          unit: "units",
        }),
      ],
      error: null,
    });

    renderCategory();

    expect(await screen.findByText("Rice")).toBeInTheDocument();
    expect(screen.getByText("Sugar")).toBeInTheDocument();
    expect(screen.getByText("Soap")).toBeInTheDocument();
    expect(screen.getByText("2 kg")).toBeInTheDocument();
    expect(screen.getByText("500 g")).toBeInTheDocument();
    expect(screen.getByText("3 Units")).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: "Food & Kitchen" }),
    ).toBeInTheDocument();
    expect(query.select).toHaveBeenCalledWith("*");
    expect(query.categoryEq).toHaveBeenCalledWith("category", "food_kitchen");
    expect(query.archivedEq).toHaveBeenCalledWith("is_archived", false);
    expect(query.order).toHaveBeenCalledWith("created_at", { ascending: true });
  });

  it("shows an error with retry when the products query fails, then recovers", async () => {
    mockProductsResult({ data: null, error: { message: "network unavailable" } });

    renderCategory();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn’t load this category’s products.",
    );

    mockProductsResult({ data: [], error: null });

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(
      await screen.findByText("No products yet. Add your first product."),
    ).toBeInTheDocument();
    expect(fromMock).toHaveBeenCalledTimes(2);
  });

  it("shows Category not found with a back link for an unknown slug", () => {
    renderCategory("/category/not-a-real-slug");

    expect(
      screen.getByRole("heading", { name: "Category not found" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to Home" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(fromMock).not.toHaveBeenCalled();
  });

  it("navigates to the product placeholder route when a product is tapped", async () => {
    mockProductsResult({
      data: [product({ id: "p1", name: "Rice", balance: 2000 })],
      error: null,
    });

    renderCategory();

    fireEvent.click(await screen.findByRole("link", { name: /Rice/ }));

    expect(await screen.findByText("Product p1")).toBeInTheDocument();
  });
});

describe("Add product form", () => {
  it("opens with the category shown read-only", async () => {
    mockProductsResult({ data: [], error: null });

    renderCategory();
    const dialog = await openAddForm();

    expect(within(dialog).getByText("Food & Kitchen")).toBeInTheDocument();
    expect(
      within(dialog).queryByRole("combobox", { name: /category/i }),
    ).not.toBeInTheDocument();
    expect(
      within(dialog).queryByRole("textbox", { name: /category/i }),
    ).not.toBeInTheDocument();
  });

  it.each([
    { label: "Mass", dimension: "mass", expectedUnit: "g" },
    { label: "Liquid", dimension: "liquid", expectedUnit: "ml" },
    { label: "Count", dimension: "count", expectedUnit: "units" },
  ])(
    "submits create_product with the unit derived from the $label dimension",
    async ({ label, dimension, expectedUnit }) => {
      mockProductsResult({ data: [], error: null });
      rpcMock.mockResolvedValue({ data: null, error: null });

      renderCategory();
      const dialog = await openAddForm();

      fillAddForm(dialog, { name: "Milk", dimension: label });
      fireEvent.click(
        within(dialog).getByRole("button", { name: "Save product" }),
      );

      await waitFor(() =>
        expect(rpcMock).toHaveBeenCalledWith("create_product", {
          p_name: "Milk",
          p_category: "food_kitchen",
          p_dimension: dimension,
          p_unit: expectedUnit,
        }),
      );
      expect(rpcMock).toHaveBeenCalledTimes(1);
    },
  );

  it("submits create_product with exact parameter names, closes, and refreshes the list", async () => {
    mockProductsResult({ data: [], error: null });

    renderCategory();
    const dialog = await openAddForm();

    fillAddForm(dialog, { name: "  Milk  ", dimension: "Liquid" });

    const created = product({
      id: "p-new",
      name: "Milk",
      dimension: "liquid",
      unit: "ml",
    });
    rpcMock.mockResolvedValue({ data: created, error: null });
    mockProductsResult({ data: [created], error: null });

    fireEvent.click(within(dialog).getByRole("button", { name: "Save product" }));

    await waitFor(() =>
      expect(rpcMock).toHaveBeenCalledWith("create_product", {
        p_name: "Milk",
        p_category: "food_kitchen",
        p_dimension: "liquid",
        p_unit: "ml",
      }),
    );
    expect(rpcMock).toHaveBeenCalledTimes(1);

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(screen.getByText("Product added.")).toBeInTheDocument();

    await waitFor(() => expect(fromMock).toHaveBeenCalledTimes(2));
    expect(await screen.findByText("Milk")).toBeInTheDocument();
  });

  it("shows the duplicate-name message and keeps the form open on RPC error", async () => {
    mockProductsResult({ data: [], error: null });

    renderCategory();
    const dialog = await openAddForm();

    fillAddForm(dialog, { name: "Milk", dimension: "Mass" });
    rpcMock.mockResolvedValue({
      data: null,
      error: {
        message: "a product with this name already exists in this category",
      },
    });

    fireEvent.click(within(dialog).getByRole("button", { name: "Save product" }));

    expect(
      await within(dialog).findByText(
        "A product with this name already exists in this category.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(rpcMock).toHaveBeenCalledTimes(1);
    expect(fromMock).toHaveBeenCalledTimes(1);
  });

  it("rejects a name over 40 graphemes before calling the RPC", async () => {
    mockProductsResult({ data: [], error: null });

    renderCategory();
    const dialog = await openAddForm();

    fillAddForm(dialog, {
      name: "😀".repeat(41),
      dimension: "Count",
    });

    fireEvent.click(within(dialog).getByRole("button", { name: "Save product" }));

    expect(
      await within(dialog).findByText(
        "Product name must be 40 characters or fewer.",
      ),
    ).toBeInTheDocument();
    expect(rpcMock).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("closes without creating when Cancel is pressed", async () => {
    mockProductsResult({ data: [], error: null });

    renderCategory();
    const dialog = await openAddForm();

    fillAddForm(dialog, { name: "Milk", dimension: "Mass" });

    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(rpcMock).not.toHaveBeenCalled();
    expect(fromMock).toHaveBeenCalledTimes(1);
  });
});

describe("Category archived toggle", () => {
  it("defaults to the Active view and queries is_archived=false", async () => {
    const query = mockProductsByArchive({
      active: {
        data: [product({ id: "p1", name: "Rice" })],
        error: null,
      },
      archived: { data: [], error: null },
    });

    renderCategory();

    expect(await screen.findByText("Rice")).toBeInTheDocument();
    expect(query.archivedEq).toHaveBeenCalledWith("is_archived", false);
    expect(query.archivedEq).not.toHaveBeenCalledWith("is_archived", true);
    expect(screen.getByRole("button", { name: "Active" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Archived" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(
      screen.getByRole("button", { name: "Add product" }),
    ).toBeInTheDocument();
  });

  it("queries is_archived=true and renders only archived products after switching to Archived", async () => {
    const query = mockProductsByArchive({
      active: {
        data: [product({ id: "p1", name: "Rice" })],
        error: null,
      },
      archived: {
        data: [
          product({ id: "p2", name: "Sugar", is_archived: true }),
        ],
        error: null,
      },
    });

    renderCategory();
    await screen.findByText("Rice");

    fireEvent.click(screen.getByRole("button", { name: "Archived" }));

    expect(await screen.findByText("Sugar")).toBeInTheDocument();
    expect(screen.queryByText("Rice")).not.toBeInTheDocument();
    expect(query.archivedEq).toHaveBeenCalledWith("is_archived", true);
    expect(screen.getByRole("button", { name: "Archived" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Active" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("shows an Archived badge on archived product rows", async () => {
    mockProductsByArchive({
      active: {
        data: [product({ id: "p1", name: "Rice" })],
        error: null,
      },
      archived: {
        data: [
          product({ id: "p2", name: "Sugar", is_archived: true }),
        ],
        error: null,
      },
    });

    renderCategory();
    await screen.findByText("Rice");

    fireEvent.click(screen.getByRole("button", { name: "Archived" }));

    const list = await screen.findByRole("list", { name: "Products" });
    expect(within(list).getByText("Sugar")).toBeInTheDocument();
    expect(within(list).getByText("Archived")).toHaveClass("archived-badge");
    expect(within(list).queryByText("Rice")).not.toBeInTheDocument();
  });

  it("shows the empty archived state without an Add button", async () => {
    mockProductsByArchive({
      active: {
        data: [product({ id: "p1", name: "Rice" })],
        error: null,
      },
      archived: { data: [], error: null },
    });

    renderCategory();
    await screen.findByText("Rice");

    fireEvent.click(screen.getByRole("button", { name: "Archived" }));

    expect(await screen.findByText("No archived products.")).toBeInTheDocument();
    expect(
      screen.queryByText("No products yet. Add your first product."),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Add product" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Add your first product" }),
    ).not.toBeInTheDocument();
  });

  it("hides the Add product button while Archived is active and restores it on Active", async () => {
    mockProductsByArchive({
      active: {
        data: [product({ id: "p1", name: "Rice" })],
        error: null,
      },
      archived: {
        data: [
          product({ id: "p2", name: "Sugar", is_archived: true }),
        ],
        error: null,
      },
    });

    renderCategory();
    await screen.findByText("Rice");
    expect(
      screen.getByRole("button", { name: "Add product" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Archived" }));
    await screen.findByText("Sugar");
    expect(
      screen.queryByRole("button", { name: "Add product" }),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Active" }));
    await screen.findByText("Rice");
    expect(
      screen.getByRole("button", { name: "Add product" }),
    ).toBeInTheDocument();
  });
});
