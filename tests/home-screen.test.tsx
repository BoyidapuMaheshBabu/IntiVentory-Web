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
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppShell } from "../src/components/AppShell";
import { Home } from "../src/pages/Home";

const { rpcMock, signOutMock, fromMock } = vi.hoisted(() => ({
  rpcMock: vi.fn(),
  signOutMock: vi.fn(),
  fromMock: vi.fn(),
}));

vi.mock("../src/lib/supabase", () => ({
  isSupabaseConfigured: true,
  supabase: { rpc: rpcMock, from: fromMock },
}));

vi.mock("../src/context/AuthContext", () => ({
  useAuth: () => ({
    session: { user: { email: "owner@example.com" } },
    user: { email: "owner@example.com" },
    loading: false,
    signOut: signOutMock,
  }),
}));

const monthStart = "2026-12-01T00:00:00+05:30";
const monthEnd = "2027-01-01T00:00:00+05:30";

function spendingResponse(totalPaise: number) {
  return {
    data: [
      {
        total_paise: totalPaise,
        month_start: monthStart,
        month_end: monthEnd,
      },
    ],
    error: null,
  };
}

function renderHome() {
  return render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>,
  );
}

function mockEmptyProducts() {
  const order = vi.fn().mockResolvedValue({ data: [], error: null });
  const archivedEq = vi.fn(() => ({ order }));
  const categoryEq = vi.fn(() => ({ eq: archivedEq }));
  const select = vi.fn(() => ({ eq: categoryEq }));

  fromMock.mockReturnValue({ select });
}

beforeEach(() => {
  rpcMock.mockReset();
  signOutMock.mockReset();
  fromMock.mockReset();
  mockEmptyProducts();
});

afterEach(() => {
  cleanup();
});

describe("Home screen", () => {
  it("shows a loading indicator while spending is pending", () => {
    rpcMock.mockReturnValue(new Promise(() => {}));

    renderHome();

    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading this month’s spending…",
    );
  });

  it("shows the month-to-date total in INR", async () => {
    rpcMock.mockResolvedValue(spendingResponse(50000));

    renderHome();

    expect(await screen.findByText("₹500")).toBeInTheDocument();
    expect(screen.getByText("This month · December")).toBeInTheDocument();
    expect(screen.queryByText(/Your inventory starts empty/)).not.toBeInTheDocument();
    expect(rpcMock).toHaveBeenCalledWith("home_month_spending");
  });

  it("shows ₹0 and the empty-inventory note for a new account", async () => {
    rpcMock.mockResolvedValue(spendingResponse(0));

    renderHome();

    expect(await screen.findByText("₹0")).toBeInTheDocument();
    expect(
      screen.getByText("Your inventory starts empty. Add your first product soon."),
    ).toBeInTheDocument();
  });

  it("shows a recoverable error and retries the request", async () => {
    rpcMock
      .mockResolvedValueOnce({ data: null, error: new Error("network unavailable") })
      .mockResolvedValueOnce(spendingResponse(12345));

    renderHome();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn’t load this month’s spending.",
    );

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByText("₹123.45")).toBeInTheDocument();
    expect(rpcMock).toHaveBeenCalledTimes(2);
  });

  it("renders the four fixed categories in canonical order", async () => {
    rpcMock.mockResolvedValue(spendingResponse(0));

    renderHome();
    await screen.findByText("₹0");

    const list = screen.getByRole("list", { name: "Product categories" });
    const links = within(list).getAllByRole("link");

    expect(links.map((link) => link.textContent)).toEqual([
      "Food & Kitchen",
      "Home Care & Cleaning",
      "Personal Care & Cosmetics",
      "Others",
    ]);
  });

  it("navigates to the category screen when a card is tapped", async () => {
    rpcMock.mockResolvedValue(spendingResponse(0));

    render(
      <MemoryRouter initialEntries={["/"]}>
        <AppShell />
      </MemoryRouter>,
    );

    fireEvent.click(await screen.findByRole("link", { name: "Food & Kitchen" }));

    expect(
      await screen.findByRole("heading", { name: "Food & Kitchen" }),
    ).toBeInTheDocument();
    expect(
      await screen.findByText("No products yet. Add your first product."),
    ).toBeInTheDocument();
  });

  it("signs out from the app header", async () => {
    rpcMock.mockResolvedValue(spendingResponse(0));
    signOutMock.mockResolvedValue(undefined);

    render(
      <MemoryRouter>
        <AppShell />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => expect(signOutMock).toHaveBeenCalledTimes(1));
  });
});
