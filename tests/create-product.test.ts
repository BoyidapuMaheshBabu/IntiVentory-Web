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

const suffix = randomUUID().slice(0, 8);

async function createUserClient(label: string): Promise<SupabaseClient> {
  const client = createClient(supabaseUrl, supabasePublishableKey, clientOptions);
  const email = `slice02-${label}-${randomUUID()}@example.com`;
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

type ProductRow = {
  id: string;
  owner_id: string;
  name: string;
  name_key: string;
  category: string;
  dimension: string;
  unit: string;
  balance: number;
  is_archived: boolean;
};

function unwrapProduct(data: unknown): ProductRow {
  const row = Array.isArray(data) ? data[0] : data;
  if (!row || typeof row !== "object") {
    throw new Error("Expected create_product to return a product row");
  }
  return row as ProductRow;
}

let userA: SupabaseClient;
let userB: SupabaseClient;

beforeAll(async () => {
  userA = await createUserClient("a");
  userB = await createUserClient("b");
});

describe("products table + create_product RPC", () => {
  it("User A can create a product via create_product", async () => {
    const { data, error } = await userA.rpc("create_product", {
      p_name: `  Dove   Soap ${suffix}  `,
      p_category: "personal_care_cosmetics",
      p_dimension: "mass",
      p_unit: "g",
    });

    expect(error).toBeNull();
    const product = unwrapProduct(data);
    expect(product.name).toBe(`Dove Soap ${suffix}`);
    expect(product.name_key).toBe(`dove soap ${suffix}`);
    expect(product.balance).toBe(0);
    expect(product.is_archived).toBe(false);
    expect(product.category).toBe("personal_care_cosmetics");
    expect(product.dimension).toBe("mass");
    expect(product.unit).toBe("g");
  });

  it("User A cannot create the same canonical name in the same category with different case", async () => {
    const first = await userA.rpc("create_product", {
      p_name: `dove ${suffix}`,
      p_category: "personal_care_cosmetics",
      p_dimension: "mass",
      p_unit: "g",
    });
    expect(first.error).toBeNull();

    const duplicate = await userA.rpc("create_product", {
      p_name: `DOVE ${suffix}`,
      p_category: "personal_care_cosmetics",
      p_dimension: "mass",
      p_unit: "g",
    });

    expect(duplicate.error).not.toBeNull();
    expect(duplicate.error?.message).toContain(
      "a product with this name already exists in this category",
    );
  });

  it("User A can create the same name in a different category", async () => {
    const name = `Cross Category ${suffix}`;

    const food = await userA.rpc("create_product", {
      p_name: name,
      p_category: "food_kitchen",
      p_dimension: "mass",
      p_unit: "g",
    });
    expect(food.error).toBeNull();

    const others = await userA.rpc("create_product", {
      p_name: name,
      p_category: "others",
      p_dimension: "mass",
      p_unit: "g",
    });
    expect(others.error).toBeNull();

    const foodProduct = unwrapProduct(food.data);
    const otherProduct = unwrapProduct(others.data);
    expect(otherProduct.id).not.toBe(foodProduct.id);
    expect(otherProduct.name_key).toBe(foodProduct.name_key);
    expect(otherProduct.category).toBe("others");
  });

  it("User B cannot SELECT User A's product (RLS blocks cross-user read)", async () => {
    const created = await userA.rpc("create_product", {
      p_name: `Private Product ${suffix}`,
      p_category: "others",
      p_dimension: "count",
      p_unit: "units",
    });
    expect(created.error).toBeNull();
    const product = unwrapProduct(created.data);

    const { data, error } = await userB
      .from("products")
      .select("id, name")
      .eq("id", product.id);

    expect(error).toBeNull();
    expect(data).toEqual([]);
  });
});
