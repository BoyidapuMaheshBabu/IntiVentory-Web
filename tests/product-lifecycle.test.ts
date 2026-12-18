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
  const email = `slice04-${label}-${randomUUID()}@example.com`;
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
  created_at: string;
  updated_at: string;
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

function archiveProduct(client: SupabaseClient, productId: string) {
  return client.rpc("archive_product", {
    p_product_id: productId,
  });
}

function restoreProduct(client: SupabaseClient, productId: string) {
  return client.rpc("restore_product", {
    p_product_id: productId,
  });
}

function deleteProductIfEmpty(client: SupabaseClient, productId: string) {
  return client.rpc("delete_product_if_empty", {
    p_product_id: productId,
  });
}

async function getProduct(
  client: SupabaseClient,
  productId: string,
): Promise<ProductRow | null> {
  const { data, error } = await client
    .from("products")
    .select("*")
    .eq("id", productId)
    .maybeSingle();
  if (error) {
    throw error;
  }
  return (data as ProductRow | null) ?? null;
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

describe("product lifecycle RPCs", () => {
  describe("archive_product", () => {
    it("archives a product while preserving balance and history", async () => {
      const product = await createProduct(userA, "Archive Happy");
      const purchase = await addPurchase(userA, product.id, 2, "kg", 50000);
      expect(purchase.error).toBeNull();

      const { data, error } = await archiveProduct(userA, product.id);

      expect(error).toBeNull();
      const archived = unwrapOne<ProductRow>(data);
      expect(archived.id).toBe(product.id);
      expect(archived.is_archived).toBe(true);
      expect(archived.balance).toBe(2000);

      const stored = await getProduct(userA, product.id);
      expect(stored?.is_archived).toBe(true);
      expect(stored?.balance).toBe(2000);

      const activities = await getActivities(userA, product.id);
      expect(activities).toHaveLength(1);
      expect(activities[0]).toMatchObject({
        kind: "purchase",
        quantity_base: 2000,
        amount_paise: 50000,
      });
    });

    it("is idempotent when archiving an already archived product", async () => {
      const product = await createProduct(userA, "Archive Idempotent");

      const first = await archiveProduct(userA, product.id);
      expect(first.error).toBeNull();

      const second = await archiveProduct(userA, product.id);
      expect(second.error).toBeNull();
      const row = unwrapOne<ProductRow>(second.data);
      expect(row.id).toBe(product.id);
      expect(row.is_archived).toBe(true);
      expect((await getProduct(userA, product.id))?.is_archived).toBe(true);
    });

    it("keeps reserving the archived product's name in its category", async () => {
      const product = await createProduct(userA, "Archive Name Reservation");
      const archive = await archiveProduct(userA, product.id);
      expect(archive.error).toBeNull();

      const duplicate = await userA.rpc("create_product", {
        p_name: product.name,
        p_category: product.category,
        p_dimension: product.dimension,
        p_unit: product.unit,
      });

      expect(duplicate.error).not.toBeNull();
      expect(duplicate.error?.message).toContain(
        "a product with this name already exists in this category",
      );
    });

    it("blocks archiving another user's product", async () => {
      const product = await createProduct(userA, "Archive Cross User");

      const { error } = await archiveProduct(userB, product.id);

      expect(error?.message).toBe("product not found");
      const stored = await getProduct(userA, product.id);
      expect(stored?.is_archived).toBe(false);
    });
  });

  describe("restore_product", () => {
    it("restores an archived product while preserving balance and history", async () => {
      const product = await createProduct(userA, "Restore Happy");
      const purchase = await addPurchase(userA, product.id, 1, "kg", 10000);
      expect(purchase.error).toBeNull();
      const archive = await archiveProduct(userA, product.id);
      expect(archive.error).toBeNull();

      const { data, error } = await restoreProduct(userA, product.id);

      expect(error).toBeNull();
      const restored = unwrapOne<ProductRow>(data);
      expect(restored.id).toBe(product.id);
      expect(restored.is_archived).toBe(false);
      expect(restored.balance).toBe(1000);

      const stored = await getProduct(userA, product.id);
      expect(stored?.is_archived).toBe(false);
      expect(stored?.balance).toBe(1000);
      expect(await getActivities(userA, product.id)).toHaveLength(1);
    });

    it("is idempotent when restoring an already active product", async () => {
      const product = await createProduct(userA, "Restore Idempotent");

      const { data, error } = await restoreProduct(userA, product.id);

      expect(error).toBeNull();
      const row = unwrapOne<ProductRow>(data);
      expect(row.id).toBe(product.id);
      expect(row.is_archived).toBe(false);
    });

    it("blocks restoring another user's product", async () => {
      const product = await createProduct(userA, "Restore Cross User");
      const archive = await archiveProduct(userA, product.id);
      expect(archive.error).toBeNull();

      const { error } = await restoreProduct(userB, product.id);

      expect(error?.message).toBe("product not found");
      const stored = await getProduct(userA, product.id);
      expect(stored?.is_archived).toBe(true);
    });
  });

  describe("delete_product_if_empty", () => {
    it("deletes an empty product with no activity history", async () => {
      const product = await createProduct(userA, "Delete Empty");

      const { error } = await deleteProductIfEmpty(userA, product.id);

      expect(error).toBeNull();
      const { data, error: selectError } = await userA
        .from("products")
        .select("id")
        .eq("id", product.id);
      expect(selectError).toBeNull();
      expect(data).toEqual([]);
    });

    it("blocks deleting a product with purchase history", async () => {
      const product = await createProduct(userA, "Delete Purchase History");
      const purchase = await addPurchase(userA, product.id, 1, "kg", 10000);
      expect(purchase.error).toBeNull();

      const { error } = await deleteProductIfEmpty(userA, product.id);

      expect(error?.message).toBe(
        "product has activity history and cannot be deleted",
      );
      expect(await getProduct(userA, product.id)).not.toBeNull();
      expect(await getActivities(userA, product.id)).toHaveLength(1);
    });

    it("blocks deleting a product with consume history", async () => {
      const product = await createProduct(userA, "Delete Consume History");
      const purchase = await addPurchase(userA, product.id, 2, "kg", 20000);
      expect(purchase.error).toBeNull();
      const consumption = await consume(userA, product.id, 500, "g");
      expect(consumption.error).toBeNull();

      const { error } = await deleteProductIfEmpty(userA, product.id);

      expect(error?.message).toBe(
        "product has activity history and cannot be deleted",
      );
      expect(await getProduct(userA, product.id)).not.toBeNull();
      const activities = await getActivities(userA, product.id);
      expect(activities).toHaveLength(2);
      expect(activities.filter((activity) => activity.kind === "consume")).toHaveLength(1);
    });

    it("blocks deleting an archived product with history", async () => {
      const product = await createProduct(userA, "Delete Archived History");
      const purchase = await addPurchase(userA, product.id, 1, "kg", 10000);
      expect(purchase.error).toBeNull();
      const archive = await archiveProduct(userA, product.id);
      expect(archive.error).toBeNull();

      const { error } = await deleteProductIfEmpty(userA, product.id);

      expect(error?.message).toBe(
        "product has activity history and cannot be deleted",
      );
      const stored = await getProduct(userA, product.id);
      expect(stored?.is_archived).toBe(true);
      expect(await getActivities(userA, product.id)).toHaveLength(1);
    });

    it("deletes an archived product with no history", async () => {
      const product = await createProduct(userA, "Delete Archived Empty");
      const archive = await archiveProduct(userA, product.id);
      expect(archive.error).toBeNull();

      const { error } = await deleteProductIfEmpty(userA, product.id);

      expect(error).toBeNull();
      expect(await getProduct(userA, product.id)).toBeNull();
    });

    it("blocks deleting another user's product", async () => {
      const product = await createProduct(userA, "Delete Cross User");

      const { error } = await deleteProductIfEmpty(userB, product.id);

      expect(error?.message).toBe("product not found");
      const stored = await getProduct(userA, product.id);
      expect(stored).not.toBeNull();
      expect(stored?.id).toBe(product.id);
    });

    it("serializes parallel delete_product_if_empty and add_purchase", async () => {
      const outcomes: string[] = [];

      for (let attempt = 0; attempt < 3; attempt += 1) {
        const product = await createProduct(userA, `Delete Purchase Race ${attempt}`);

        const [deleteResult, purchaseResult] = await Promise.all([
          deleteProductIfEmpty(userA, product.id),
          addPurchase(userA, product.id, 1, "kg", 10000),
        ]);

        const stored = await getProduct(userA, product.id);
        const activities = await getActivities(userA, product.id);

        if (!deleteResult.error) {
          // Delete won the row lock: purchase must fail and nothing remains.
          expect(purchaseResult.error?.message).toBe("product not found");
          expect(stored).toBeNull();
          expect(activities).toHaveLength(0);
          outcomes.push("delete-won");
        } else {
          // Purchase won the row lock: delete must see the new history.
          expect(deleteResult.error.message).toBe(
            "product has activity history and cannot be deleted",
          );
          expect(purchaseResult.error).toBeNull();
          expect(stored?.balance).toBe(1000);
          expect(activities).toHaveLength(1);
          expect(activities[0]).toMatchObject({
            kind: "purchase",
            quantity_base: 1000,
            amount_paise: 10000,
          });
          outcomes.push("purchase-won");
        }
      }

      expect(outcomes).toHaveLength(3);
    });
  });
});
