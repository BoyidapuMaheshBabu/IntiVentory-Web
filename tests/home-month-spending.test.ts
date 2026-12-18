import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    "VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY must be set in .env.local",
  );
}

const clientOptions = {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
};

const IST_OFFSET_MS = 330 * 60 * 1000;

type TestUser = {
  client: SupabaseClient;
  id: string;
};

async function createUser(label: string): Promise<TestUser> {
  const client = createClient(supabaseUrl, supabasePublishableKey, clientOptions);
  const email = `slice05-${label}-${randomUUID()}@example.com`;
  const password = `Test-pass-${randomUUID()}`;

  const { data, error } = await client.auth.signUp({ email, password });
  if (error) {
    throw error;
  }

  let userId = data.user?.id;

  if (!data.session) {
    const { data: signInData, error: signInError } = await client.auth.signInWithPassword({
      email,
      password,
    });
    if (signInError) {
      throw signInError;
    }
    userId = signInData.user?.id ?? userId;
  }

  if (!userId) {
    throw new Error("Expected signup to return a user id");
  }

  return { client, id: userId };
}

type Dimension = "mass" | "liquid" | "count";
type Unit = "g" | "kg" | "ml" | "L" | "units";

type ProductRow = {
  id: string;
  name: string;
  category: string;
  dimension: Dimension;
  unit: Unit;
  balance: number;
  is_archived: boolean;
};

type SpendingRow = {
  total_paise: number;
  month_start: string;
  month_end: string;
};

function unwrapOne<T>(data: unknown): T {
  const row = Array.isArray(data) ? data[0] : data;
  if (!row || typeof row !== "object") {
    throw new Error("Expected an RPC result row");
  }
  return row as T;
}

async function createProduct(
  user: TestUser,
  prefix: string,
  options: {
    category?: string;
    dimension?: Dimension;
    unit?: Unit;
  } = {},
): Promise<ProductRow> {
  const dimension = options.dimension ?? "mass";
  const unit =
    options.unit ??
    (dimension === "liquid" ? "ml" : dimension === "count" ? "units" : "g");

  const { data, error } = await user.client.rpc("create_product", {
    p_name: `${prefix} ${randomUUID()}`,
    p_category: options.category ?? "food_kitchen",
    p_dimension: dimension,
    p_unit: unit,
  });
  if (error) {
    throw error;
  }
  return unwrapOne<ProductRow>(data);
}

function addPurchase(
  client: SupabaseClient,
  productId: string,
  quantity: number,
  unit: Unit,
  amountPaise: number,
) {
  return client.rpc("add_purchase", {
    p_product_id: productId,
    p_quantity: quantity,
    p_unit: unit,
    p_amount_paise: amountPaise,
  });
}

function consume(
  client: SupabaseClient,
  productId: string,
  quantity: number,
  unit: Unit,
) {
  return client.rpc("consume", {
    p_product_id: productId,
    p_quantity: quantity,
    p_unit: unit,
  });
}

function archiveProduct(client: SupabaseClient, productId: string) {
  return client.rpc("archive_product", {
    p_product_id: productId,
  });
}

async function getProductBalance(
  client: SupabaseClient,
  productId: string,
): Promise<number> {
  const { data, error } = await client
    .from("products")
    .select("balance")
    .eq("id", productId)
    .single();
  if (error) {
    throw error;
  }
  return (data as { balance: number }).balance;
}

async function getMonthSpending(client: SupabaseClient): Promise<SpendingRow> {
  const { data, error } = await client.rpc("home_month_spending");
  if (error) {
    throw error;
  }
  return unwrapOne<SpendingRow>(data);
}

async function insertPurchaseFixture(
  user: TestUser,
  productId: string,
  createdAt: string,
  amountPaise: number,
): Promise<void> {
  const { error } = await user.client.from("activities").insert({
    owner_id: user.id,
    product_id: productId,
    kind: "purchase",
    quantity_base: 1,
    unit_entered: "g",
    amount_paise: amountPaise,
    created_at: createdAt,
  });
  if (error) {
    throw error;
  }
}

describe("home_month_spending RPC", () => {
  it("returns zero for a fresh user and a valid current-month window", async () => {
    const user = await createUser("fresh");

    const spending = await getMonthSpending(user.client);

    expect(spending.total_paise).toBe(0);
    expect(new Date(spending.month_start).getTime()).toBeLessThan(Date.now());
    expect(Date.now()).toBeLessThan(new Date(spending.month_end).getTime());
  });

  it("sums a single purchase in the current month", async () => {
    const user = await createUser("single");
    const product = await createProduct(user, "Single Purchase");
    const purchase = await addPurchase(user.client, product.id, 2, "kg", 50000);
    expect(purchase.error).toBeNull();

    const spending = await getMonthSpending(user.client);

    expect(spending.total_paise).toBe(50000);
  });

  it("sums multiple purchases across products and categories", async () => {
    const user = await createUser("multiple");
    const massProduct = await createProduct(user, "Multiple Mass");
    const liquidProduct = await createProduct(user, "Multiple Liquid", {
      category: "home_care_cleaning",
      dimension: "liquid",
      unit: "ml",
    });

    const first = await addPurchase(user.client, massProduct.id, 1, "kg", 50000);
    expect(first.error).toBeNull();
    const second = await addPurchase(user.client, liquidProduct.id, 500, "ml", 25050);
    expect(second.error).toBeNull();

    const spending = await getMonthSpending(user.client);

    expect(spending.total_paise).toBe(75050);
  });

  it("allows a zero-rupee purchase that adds stock but no spending", async () => {
    const user = await createUser("zero");
    const product = await createProduct(user, "Zero Amount Purchase");

    const purchase = await addPurchase(user.client, product.id, 1, "kg", 0);
    expect(purchase.error).toBeNull();
    expect(await getProductBalance(user.client, product.id)).toBe(1000);

    const spending = await getMonthSpending(user.client);

    expect(spending.total_paise).toBe(0);
  });

  it("does not count consume records as spending", async () => {
    const user = await createUser("consume");
    const product = await createProduct(user, "Consume No Spending");
    const purchase = await addPurchase(user.client, product.id, 2, "kg", 10000);
    expect(purchase.error).toBeNull();

    const consumption = await consume(user.client, product.id, 500, "g");
    expect(consumption.error).toBeNull();

    const spending = await getMonthSpending(user.client);

    expect(spending.total_paise).toBe(10000);
  });

  it("excludes purchases from before the current month", async () => {
    const user = await createUser("previous-month");
    const product = await createProduct(user, "Previous Month");
    const { month_start: monthStart } = await getMonthSpending(user.client);
    const startMs = new Date(monthStart).getTime();

    await insertPurchaseFixture(
      user,
      product.id,
      new Date(startMs - 1000).toISOString(),
      1111,
    );
    await insertPurchaseFixture(
      user,
      product.id,
      new Date(startMs - 24 * 60 * 60 * 1000).toISOString(),
      2222,
    );

    const spending = await getMonthSpending(user.client);

    expect(spending.total_paise).toBe(0);
  });

  it("includes a purchase at the exact month_start boundary", async () => {
    const user = await createUser("lower-boundary");
    const product = await createProduct(user, "Lower Boundary");
    const { month_start: monthStart } = await getMonthSpending(user.client);

    await insertPurchaseFixture(
      user,
      product.id,
      new Date(monthStart).toISOString(),
      12345,
    );

    const spending = await getMonthSpending(user.client);

    expect(spending.total_paise).toBe(12345);
  });

  it("excludes purchases at month_end and at future timestamps within the month", async () => {
    const user = await createUser("upper-boundary");
    const product = await createProduct(user, "Upper Boundary");
    const { month_start: monthStart, month_end: monthEnd } =
      await getMonthSpending(user.client);
    const endMs = new Date(monthEnd).getTime();

    await insertPurchaseFixture(
      user,
      product.id,
      new Date(endMs).toISOString(),
      3333,
    );

    const futureMs = Date.now() + 60 * 60 * 1000;
    if (futureMs < endMs) {
      await insertPurchaseFixture(
        user,
        product.id,
        new Date(futureMs).toISOString(),
        4444,
      );
    }

    const spending = await getMonthSpending(user.client);

    expect(new Date(monthStart).getTime()).toBeLessThan(endMs);
    expect(spending.total_paise).toBe(0);
  });

  it("uses Asia/Kolkata month boundaries rather than UTC", async () => {
    const user = await createUser("ist-boundary");
    const product = await createProduct(user, "IST Boundary");
    const { month_start: monthStart, month_end: monthEnd } =
      await getMonthSpending(user.client);

    const start = new Date(monthStart);
    const end = new Date(monthEnd);
    const startIst = new Date(start.getTime() + IST_OFFSET_MS);
    const endIst = new Date(end.getTime() + IST_OFFSET_MS);

    expect(startIst.getUTCDate()).toBe(1);
    expect(startIst.getUTCHours()).toBe(0);
    expect(startIst.getUTCMinutes()).toBe(0);
    expect(startIst.getUTCSeconds()).toBe(0);
    expect(startIst.getUTCMilliseconds()).toBe(0);
    expect(start.getUTCHours()).toBe(18);
    expect(start.getUTCMinutes()).toBe(30);

    expect(endIst.getUTCDate()).toBe(1);
    expect(endIst.getUTCHours()).toBe(0);
    expect(endIst.getUTCMinutes()).toBe(0);
    expect(end.getUTCHours()).toBe(18);
    expect(end.getUTCMinutes()).toBe(30);
    expect((startIst.getUTCMonth() + 1) % 12).toBe(endIst.getUTCMonth());

    const startMs = start.getTime();
    await insertPurchaseFixture(
      user,
      product.id,
      new Date(startMs - 1000).toISOString(),
      700,
    );
    await insertPurchaseFixture(
      user,
      product.id,
      new Date(startMs).toISOString(),
      800,
    );

    const spending = await getMonthSpending(user.client);

    expect(spending.total_paise).toBe(800);
  });

  it("isolates spending between users", async () => {
    const userA = await createUser("isolation-a");
    const userB = await createUser("isolation-b");
    const productA = await createProduct(userA, "Isolation A");
    const productB = await createProduct(userB, "Isolation B");

    const purchaseA = await addPurchase(userA.client, productA.id, 1, "kg", 5000);
    expect(purchaseA.error).toBeNull();
    const purchaseB = await addPurchase(userB.client, productB.id, 2, "kg", 8000);
    expect(purchaseB.error).toBeNull();

    expect((await getMonthSpending(userA.client)).total_paise).toBe(5000);
    expect((await getMonthSpending(userB.client)).total_paise).toBe(8000);
  });

  it("still counts purchases of archived products", async () => {
    const user = await createUser("archived");
    const product = await createProduct(user, "Archived Product Spending");
    const purchase = await addPurchase(user.client, product.id, 3, "kg", 30000);
    expect(purchase.error).toBeNull();

    const archive = await archiveProduct(user.client, product.id);
    expect(archive.error).toBeNull();

    const spending = await getMonthSpending(user.client);

    expect(spending.total_paise).toBe(30000);
  });

  it("returns a timestamptz window matching date_trunc in Asia/Kolkata and a safe integer total", async () => {
    const user = await createUser("window-match");
    const product = await createProduct(user, "Window Match");
    const purchase = await addPurchase(user.client, product.id, 1, "kg", 100000);
    expect(purchase.error).toBeNull();

    const referenceIst = new Date(Date.now() + IST_OFFSET_MS);
    const expectedStartMs =
      Date.UTC(referenceIst.getUTCFullYear(), referenceIst.getUTCMonth(), 1) -
      IST_OFFSET_MS;
    const expectedEndMs =
      Date.UTC(referenceIst.getUTCFullYear(), referenceIst.getUTCMonth() + 1, 1) -
      IST_OFFSET_MS;

    const spending = await getMonthSpending(user.client);

    expect(new Date(spending.month_start).getTime()).toBe(expectedStartMs);
    expect(new Date(spending.month_end).getTime()).toBe(expectedEndMs);
    expect(typeof spending.total_paise).toBe("number");
    expect(Number.isSafeInteger(spending.total_paise)).toBe(true);
    expect(spending.total_paise).toBe(100000);
  });
});
