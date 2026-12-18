import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { beforeAll, describe, expect, it } from "vitest";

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

async function createUserClient(label: string): Promise<SupabaseClient> {
  const client = createClient(supabaseUrl, supabasePublishableKey, clientOptions);
  const email = `slice03-${label}-${randomUUID()}@example.com`;
  const password = `Test-pass-${randomUUID()}`;

  const { data, error } = await client.auth.signUp({ email, password });
  if (error) {
    throw error;
  }

  if (!data.session) {
    const { error: signInError } = await client.auth.signInWithPassword({
      email,
      password,
    });
    if (signInError) {
      throw signInError;
    }
  }

  return client;
}

type Dimension = "mass" | "liquid" | "count";
type Unit = "g" | "kg" | "ml" | "L" | "units";

type ProductRow = {
  id: string;
  owner_id: string;
  name: string;
  name_key: string;
  category: string;
  dimension: Dimension;
  unit: Unit;
  balance: number;
  is_archived: boolean;
};

type OperationRow = {
  activity_id: string;
  product_id: string;
  kind: "purchase" | "consume";
  quantity_base: number;
  unit_entered: Unit;
  amount_paise: number | null;
  created_at: string;
  new_balance: number;
};

type ActivityRow = {
  id: string;
  product_id: string;
  kind: string;
  quantity_base: number;
  unit_entered: string;
  amount_paise: number | null;
};

function unwrapOne<T>(data: unknown): T {
  const row = Array.isArray(data) ? data[0] : data;
  if (!row || typeof row !== "object") {
    throw new Error("Expected an RPC result row");
  }
  return row as T;
}

let userA: SupabaseClient;
let userB: SupabaseClient;
let concurrencyProductId: string | undefined;

beforeAll(async () => {
  userA = await createUserClient("a");
  userB = await createUserClient("b");
});

async function createProduct(
  client: SupabaseClient,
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

  const { data, error } = await client.rpc("create_product", {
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

async function getBalance(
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

async function getActivities(
  client: SupabaseClient,
  productId: string,
): Promise<ActivityRow[]> {
  const { data, error } = await client
    .from("activities")
    .select("id, product_id, kind, quantity_base, unit_entered, amount_paise")
    .eq("product_id", productId);
  if (error) {
    throw error;
  }
  return (data ?? []) as ActivityRow[];
}

describe("activities table + add_purchase + consume RPCs", () => {
  it("add_purchase happy path records purchase and updates balance", async () => {
    const product = await createProduct(userA, "Purchase Happy");
    expect(await getBalance(userA, product.id)).toBe(0);

    const { data, error } = await addPurchase(
      userA,
      product.id,
      2,
      "kg",
      50000,
    );

    expect(error).toBeNull();
    const operation = unwrapOne<OperationRow>(data);
    expect(operation.kind).toBe("purchase");
    expect(operation.quantity_base).toBe(2000);
    expect(operation.unit_entered).toBe("kg");
    expect(operation.amount_paise).toBe(50000);
    expect(operation.new_balance).toBe(2000);
    expect(await getBalance(userA, product.id)).toBe(2000);

    const activities = await getActivities(userA, product.id);
    expect(activities).toHaveLength(1);
    expect(activities[0]).toMatchObject({
      id: operation.activity_id,
      kind: "purchase",
      quantity_base: 2000,
      unit_entered: "kg",
      amount_paise: 50000,
    });
  });

  it("add_purchase allows a zero amount", async () => {
    const product = await createProduct(userA, "Purchase Zero Amount");
    const { data, error } = await addPurchase(userA, product.id, 1, "kg", 0);

    expect(error).toBeNull();
    const operation = unwrapOne<OperationRow>(data);
    expect(operation.amount_paise).toBe(0);
    expect(operation.new_balance).toBe(1000);
    expect(await getBalance(userA, product.id)).toBe(1000);
  });

  it("add_purchase rejects a negative amount", async () => {
    const product = await createProduct(userA, "Purchase Negative Amount");
    const { error } = await addPurchase(userA, product.id, 1, "kg", -100);

    expect(error?.message).toBe("amount must be zero or positive");
    expect(await getBalance(userA, product.id)).toBe(0);
    expect(await getActivities(userA, product.id)).toHaveLength(0);
  });

  it("add_purchase rejects zero quantity", async () => {
    const product = await createProduct(userA, "Purchase Zero Qty");
    const { error } = await addPurchase(userA, product.id, 0, "kg", 100);

    expect(error?.message).toBe("quantity must be greater than zero");
    expect(await getBalance(userA, product.id)).toBe(0);
    expect(await getActivities(userA, product.id)).toHaveLength(0);
  });

  it("add_purchase rejects negative quantity", async () => {
    const product = await createProduct(userA, "Purchase Negative Qty");
    const { error } = await addPurchase(userA, product.id, -1, "kg", 100);

    expect(error?.message).toBe("quantity must be greater than zero");
    expect(await getBalance(userA, product.id)).toBe(0);
    expect(await getActivities(userA, product.id)).toHaveLength(0);
  });

  it("add_purchase rejects a fractional base quantity", async () => {
    const product = await createProduct(userA, "Purchase Fractional Base");
    const { error } = await addPurchase(userA, product.id, 0.5, "g", 100);

    expect(error?.message).toBe("quantity cannot be represented in base units");
    expect(await getBalance(userA, product.id)).toBe(0);
    expect(await getActivities(userA, product.id)).toHaveLength(0);
  });

  it("add_purchase accepts a fractional entered unit that converts to an integer base quantity", async () => {
    const product = await createProduct(userA, "Purchase Fractional Kg");
    const { data, error } = await addPurchase(
      userA,
      product.id,
      0.5,
      "kg",
      25000,
    );

    expect(error).toBeNull();
    const operation = unwrapOne<OperationRow>(data);
    expect(operation.quantity_base).toBe(500);
    expect(operation.unit_entered).toBe("kg");
    expect(operation.new_balance).toBe(500);
    expect(await getBalance(userA, product.id)).toBe(500);

    const activities = await getActivities(userA, product.id);
    expect(activities).toHaveLength(1);
    expect(activities[0]).toMatchObject({
      kind: "purchase",
      quantity_base: 500,
      unit_entered: "kg",
    });
  });

  it("add_purchase rejects a unit that does not match the product dimension", async () => {
    const product = await createProduct(userA, "Purchase Wrong Unit", {
      category: "home_care_cleaning",
      dimension: "liquid",
      unit: "ml",
    });
    const { error } = await addPurchase(userA, product.id, 1, "kg", 100);

    expect(error?.message).toBe("invalid unit for product dimension");
    expect(await getBalance(userA, product.id)).toBe(0);
    expect(await getActivities(userA, product.id)).toHaveLength(0);
  });

  it("add_purchase is blocked for another user's product", async () => {
    const product = await createProduct(userA, "Purchase Cross User");
    const { error } = await addPurchase(userB, product.id, 1, "kg", 100);

    expect(error?.message).toBe("product not found");
    expect(await getBalance(userA, product.id)).toBe(0);
    expect(await getActivities(userA, product.id)).toHaveLength(0);
  });

  it("consume happy path records consume and subtracts from balance", async () => {
    const product = await createProduct(userA, "Consume Happy");
    const purchase = await addPurchase(userA, product.id, 2, "kg", 50000);
    expect(purchase.error).toBeNull();

    const { data, error } = await consume(userA, product.id, 500, "g");

    expect(error).toBeNull();
    const operation = unwrapOne<OperationRow>(data);
    expect(operation.kind).toBe("consume");
    expect(operation.quantity_base).toBe(500);
    expect(operation.unit_entered).toBe("g");
    expect(operation.amount_paise).toBeNull();
    expect(operation.new_balance).toBe(1500);
    expect(await getBalance(userA, product.id)).toBe(1500);

    const activities = await getActivities(userA, product.id);
    expect(activities).toHaveLength(2);
    const consumeActivity = activities.find((a) => a.kind === "consume");
    expect(consumeActivity).toMatchObject({
      id: operation.activity_id,
      kind: "consume",
      quantity_base: 500,
      unit_entered: "g",
      amount_paise: null,
    });
  });

  it("consume rejects insufficient stock without creating an activity", async () => {
    const product = await createProduct(userA, "Consume Insufficient");
    const purchase = await addPurchase(userA, product.id, 2, "kg", 50000);
    expect(purchase.error).toBeNull();

    const { error } = await consume(userA, product.id, 5, "kg");

    expect(error?.message).toBe("insufficient stock");
    expect(await getBalance(userA, product.id)).toBe(2000);
    const activities = await getActivities(userA, product.id);
    expect(activities).toHaveLength(1);
    expect(activities[0]).toMatchObject({ kind: "purchase" });
  });

  it("consume allows consuming the exact balance", async () => {
    const product = await createProduct(userA, "Consume Exact");
    const purchase = await addPurchase(userA, product.id, 2, "kg", 50000);
    expect(purchase.error).toBeNull();

    const { data, error } = await consume(userA, product.id, 2000, "g");

    expect(error).toBeNull();
    const operation = unwrapOne<OperationRow>(data);
    expect(operation.new_balance).toBe(0);
    expect(await getBalance(userA, product.id)).toBe(0);
    const activities = await getActivities(userA, product.id);
    expect(activities.filter((a) => a.kind === "consume")).toHaveLength(1);
  });

  it("consume rejects zero quantity", async () => {
    const product = await createProduct(userA, "Consume Zero Qty");
    const purchase = await addPurchase(userA, product.id, 1, "kg", 10000);
    expect(purchase.error).toBeNull();

    const { error } = await consume(userA, product.id, 0, "g");

    expect(error?.message).toBe("quantity must be greater than zero");
    expect(await getBalance(userA, product.id)).toBe(1000);
    expect(await getActivities(userA, product.id)).toHaveLength(1);
  });

  it("consume rejects a fractional base quantity", async () => {
    const product = await createProduct(userA, "Consume Fractional Base");
    const purchase = await addPurchase(userA, product.id, 1, "kg", 10000);
    expect(purchase.error).toBeNull();

    const { error } = await consume(userA, product.id, 0.5, "g");

    expect(error?.message).toBe("quantity cannot be represented in base units");
    expect(await getBalance(userA, product.id)).toBe(1000);
    expect(await getActivities(userA, product.id)).toHaveLength(1);
  });

  it("consume is blocked for another user's product", async () => {
    const product = await createProduct(userA, "Consume Cross User");
    const purchase = await addPurchase(userA, product.id, 2, "kg", 50000);
    expect(purchase.error).toBeNull();

    const { error } = await consume(userB, product.id, 500, "g");

    expect(error?.message).toBe("product not found");
    expect(await getBalance(userA, product.id)).toBe(2000);
    expect(await getActivities(userA, product.id)).toHaveLength(1);
  });

  it("parallel consumes only allow stock-backed successes", async () => {
    const product = await createProduct(userA, "Consume Concurrency", {
      category: "home_care_cleaning",
      dimension: "count",
      unit: "units",
    });
    const purchase = await addPurchase(userA, product.id, 5, "units", 1000);
    expect(purchase.error).toBeNull();
    concurrencyProductId = product.id;

    const attempts = await Promise.all(
      Array.from({ length: 10 }, () => consume(userA, product.id, 1, "units")),
    );

    const successes = attempts.filter((result) => !result.error);
    const failures = attempts.filter((result) => result.error);
    expect(successes).toHaveLength(5);
    expect(failures).toHaveLength(5);
    for (const failure of failures) {
      expect(failure.error?.message).toBe("insufficient stock");
    }

    const balances = successes.map(
      (result) => unwrapOne<OperationRow>(result.data).new_balance,
    );
    expect([...balances].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4]);
    expect(await getBalance(userA, product.id)).toBe(0);

    const activities = await getActivities(userA, product.id);
    expect(activities.filter((a) => a.kind === "purchase")).toHaveLength(1);
    expect(activities.filter((a) => a.kind === "consume")).toHaveLength(5);
  });

  it("direct UPDATE on activities is denied (no UPDATE policy)", async () => {
    const product = await createProduct(userA, "Activity Update Denied");
    const purchase = await addPurchase(userA, product.id, 1, "kg", 50000);
    expect(purchase.error).toBeNull();
    const activity = unwrapOne<OperationRow>(purchase.data);

    const updateResult = await userA
      .from("activities")
      .update({ amount_paise: 12345 })
      .eq("id", activity.activity_id)
      .select("id, amount_paise");

    if (updateResult.error) {
      expect(updateResult.error).toBeTruthy();
    } else {
      expect(updateResult.data ?? []).toEqual([]);
    }

    const { data: after, error: afterError } = await userA
      .from("activities")
      .select("amount_paise")
      .eq("id", activity.activity_id)
      .single();
    expect(afterError).toBeNull();
    expect((after as { amount_paise: number | null }).amount_paise).toBe(50000);
  });

  it("direct DELETE on activities is denied (no DELETE policy)", async () => {
    const product = await createProduct(userA, "Activity Delete Denied");
    const purchase = await addPurchase(userA, product.id, 1, "kg", 50000);
    expect(purchase.error).toBeNull();
    const activity = unwrapOne<OperationRow>(purchase.data);

    const deleteResult = await userA
      .from("activities")
      .delete()
      .eq("id", activity.activity_id)
      .select("id");

    if (deleteResult.error) {
      expect(deleteResult.error).toBeTruthy();
    } else {
      expect(deleteResult.data ?? []).toEqual([]);
    }

    const { data: after, error: afterError } = await userA
      .from("activities")
      .select("id")
      .eq("id", activity.activity_id)
      .single();
    expect(afterError).toBeNull();
    expect((after as { id: string }).id).toBe(activity.activity_id);
  });

  it("reconciles product balance with purchase minus consume activity sums", async () => {
    expect(concurrencyProductId).toBeTruthy();
    const activities = await getActivities(userA, concurrencyProductId!);
    const purchased = activities
      .filter((a) => a.kind === "purchase")
      .reduce((sum, a) => sum + a.quantity_base, 0);
    const consumed = activities
      .filter((a) => a.kind === "consume")
      .reduce((sum, a) => sum + a.quantity_base, 0);
    const balance = await getBalance(userA, concurrencyProductId!);

    expect(purchased).toBe(5);
    expect(consumed).toBe(5);
    expect(balance).toBe(purchased - consumed);
    expect(balance).toBe(0);
  });
});
