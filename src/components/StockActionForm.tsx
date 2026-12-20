import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { supabase } from "../lib/supabase";

export type StockActionMode = "purchase" | "consume";

type StockActionProduct = {
  id: string;
  name: string;
  dimension: string;
};

type StockActionFormProps = {
  product: StockActionProduct;
  mode: StockActionMode;
  onClose: () => void;
  onSuccess: () => void;
};

type FormErrors = {
  quantity?: string;
  unit?: string;
  amount?: string;
  form?: string;
  insufficientStock?: string;
};

const DIMENSION_LABELS: Record<string, string> = {
  mass: "Mass",
  liquid: "Liquid",
  count: "Count",
};

const BASE_UNIT_BY_DIMENSION: Record<string, string> = {
  mass: "g",
  liquid: "ml",
  count: "units",
};

const UNITS_BY_DIMENSION: Record<string, string[]> = {
  mass: ["g", "kg"],
  liquid: ["ml", "L"],
  count: ["units"],
};

const UNIT_FACTORS: Record<string, number> = {
  g: 1,
  kg: 1000,
  ml: 1,
  L: 1000,
  units: 1,
};

const AMOUNT_PATTERN = /^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/;

const INSUFFICIENT_STOCK_MESSAGE =
  "Not enough stock available to consume this quantity.";

const GENERIC_ERROR_BY_MODE: Record<StockActionMode, string> = {
  purchase: "We couldn’t record this purchase. Please try again.",
  consume: "We couldn’t record this consumption. Please try again.",
};

function getBaseQuantity(rawQuantity: string, factor: number): number | null {
  const trimmed = rawQuantity.trim();
  const value = Number(trimmed);
  if (!trimmed || !Number.isFinite(value)) return null;

  const decimalMatch = /^(\d*)(?:\.(\d*))?$/.exec(trimmed);
  if (decimalMatch) {
    const wholePart = decimalMatch[1] || "0";
    const fractionPart = decimalMatch[2] ?? "";
    const digits = `${wholePart}${fractionPart}`.replace(/^0+(?=\d)/, "");
    const scaled = Number(digits || "0") * factor;
    const divisor = 10 ** fractionPart.length;
    if (Number.isSafeInteger(scaled) && Number.isSafeInteger(divisor)) {
      if (scaled % divisor !== 0) return null;
      return scaled / divisor;
    }
  }

  const baseQuantity = value * factor;
  return Number.isInteger(baseQuantity) ? baseQuantity : null;
}

function isInsufficientStockMessage(message: string | undefined): boolean {
  return Boolean(message?.toLowerCase().includes("insufficient stock"));
}

export function StockActionForm({
  product,
  mode,
  onClose,
  onSuccess,
}: StockActionFormProps) {
  const allowedUnits = UNITS_BY_DIMENSION[product.dimension] ?? [];
  const initialUnit =
    BASE_UNIT_BY_DIMENSION[product.dimension] ?? allowedUnits[0] ?? "";
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState(initialUnit);
  const [amount, setAmount] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const quantityInputRef = useRef<HTMLInputElement>(null);

  const isPurchase = mode === "purchase";
  const dimensionLabel =
    DIMENSION_LABELS[product.dimension] ?? product.dimension;
  const title = isPurchase ? "Purchase stock" : "Consume stock";

  useEffect(() => {
    quantityInputRef.current?.focus();
  }, []);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  function clearErrors(...keys: (keyof FormErrors)[]) {
    setErrors((previous) => {
      let changed = false;
      const next = { ...previous };

      for (const key of keys) {
        if (next[key]) {
          delete next[key];
          changed = true;
        }
      }

      return changed ? next : previous;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const nextErrors: FormErrors = {};
    const trimmedQuantity = quantity.trim();
    const quantityValue = Number(trimmedQuantity);
    const factor = UNIT_FACTORS[unit];
    const unitIsAllowed = allowedUnits.includes(unit) && Boolean(factor);

    if (!unitIsAllowed) {
      nextErrors.unit = "Choose a valid unit for this product.";
    }

    if (!trimmedQuantity) {
      nextErrors.quantity = "Enter a quantity.";
    } else if (!Number.isFinite(quantityValue) || quantityValue <= 0) {
      nextErrors.quantity = "Quantity must be greater than zero.";
    } else if (unitIsAllowed) {
      const baseQuantity = getBaseQuantity(trimmedQuantity, factor);
      if (baseQuantity === null || baseQuantity <= 0) {
        nextErrors.quantity = "Quantity cannot be represented in base units.";
      }
    }

    if (isPurchase) {
      const trimmedAmount = amount.trim();
      const amountValue = Number(trimmedAmount);

      if (!trimmedAmount) {
        nextErrors.amount = "Enter an amount.";
      } else if (Number.isFinite(amountValue) && amountValue < 0) {
        nextErrors.amount = "Amount must be zero or more.";
      } else if (
        !AMOUNT_PATTERN.test(trimmedAmount) ||
        !Number.isFinite(amountValue)
      ) {
        nextErrors.amount = "Enter an amount with up to 2 decimal places.";
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});

    try {
      const client = supabase;
      if (!client) {
        setErrors({ form: GENERIC_ERROR_BY_MODE[mode] });
        setSubmitting(false);
        return;
      }

      const result = isPurchase
        ? await client.rpc("add_purchase", {
            p_product_id: product.id,
            p_quantity: quantityValue,
            p_unit: unit,
            p_amount_paise: Math.round(Number(amount.trim()) * 100),
          })
        : await client.rpc("consume", {
            p_product_id: product.id,
            p_quantity: quantityValue,
            p_unit: unit,
          });

      if (result.error) {
        if (!isPurchase && isInsufficientStockMessage(result.error.message)) {
          setErrors({ insufficientStock: INSUFFICIENT_STOCK_MESSAGE });
        } else {
          setErrors({ form: GENERIC_ERROR_BY_MODE[mode] });
        }
        setSubmitting(false);
        return;
      }

      onSuccess();
    } catch (error) {
      if (
        !isPurchase &&
        error instanceof Error &&
        isInsufficientStockMessage(error.message)
      ) {
        setErrors({ insufficientStock: INSUFFICIENT_STOCK_MESSAGE });
      } else {
        setErrors({ form: GENERIC_ERROR_BY_MODE[mode] });
      }
      setSubmitting(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="stock-action-title"
      >
        <header className="modal-header">
          <div>
            <p className="modal-eyebrow">{isPurchase ? "Purchase" : "Consume"}</p>
            <h2 className="modal-title" id="stock-action-title">
              {title}
            </h2>
          </div>
          <button
            className="modal-close"
            type="button"
            onClick={onClose}
            aria-label={
              isPurchase ? "Close purchase form" : "Close consume form"
            }
          >
            ×
          </button>
        </header>

        <form
          className="stock-action-form"
          onSubmit={handleSubmit}
          aria-busy={submitting}
          noValidate
        >
          <div className="stock-action-context">
            <div className="field-group">
              <span className="form-static-label">Product</span>
              <p className="form-static-value">{product.name}</p>
            </div>
            <div className="field-group">
              <span className="form-static-label">Dimension</span>
              <p className="form-static-value">{dimensionLabel}</p>
            </div>
          </div>

          <div className="stock-action-quantity-row">
            <div className="field-group">
              <label htmlFor="stock-quantity">Quantity</label>
              <input
                ref={quantityInputRef}
                id="stock-quantity"
                name="quantity"
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                required
                value={quantity}
                onChange={(event) => {
                  setQuantity(event.target.value);
                  clearErrors("quantity", "form", "insufficientStock");
                }}
                aria-invalid={Boolean(errors.quantity)}
                aria-describedby={
                  errors.quantity ? "stock-quantity-error" : undefined
                }
              />
              {errors.quantity && (
                <p
                  className="field-hint field-hint-error"
                  id="stock-quantity-error"
                >
                  {errors.quantity}
                </p>
              )}
            </div>

            <div className="field-group">
              <label htmlFor="stock-unit">Unit</label>
              <select
                id="stock-unit"
                name="unit"
                required
                value={unit}
                onChange={(event) => {
                  setUnit(event.target.value);
                  clearErrors("unit", "form", "insufficientStock");
                }}
                aria-invalid={Boolean(errors.unit)}
                aria-describedby={errors.unit ? "stock-unit-error" : undefined}
              >
                {allowedUnits.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {errors.unit && (
                <p className="field-hint field-hint-error" id="stock-unit-error">
                  {errors.unit}
                </p>
              )}
            </div>
          </div>

          {isPurchase && (
            <div className="field-group">
              <label htmlFor="stock-amount">Amount spent in ₹</label>
              <input
                id="stock-amount"
                name="amount"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                required
                placeholder="0.00"
                value={amount}
                onChange={(event) => {
                  setAmount(event.target.value);
                  clearErrors("amount", "form");
                }}
                aria-invalid={Boolean(errors.amount)}
                aria-describedby={
                  errors.amount ? "stock-amount-error" : undefined
                }
              />
              <p className="field-hint">
                Enter 0 for a free item. Up to 2 decimal places.
              </p>
              {errors.amount && (
                <p
                  className="field-hint field-hint-error"
                  id="stock-amount-error"
                >
                  {errors.amount}
                </p>
              )}
            </div>
          )}

          {errors.insufficientStock && (
            <p className="form-error stock-action-insufficient" role="alert">
              {errors.insufficientStock}
            </p>
          )}

          {errors.form && (
            <p className="form-error" role="alert">
              {errors.form}
            </p>
          )}

          <div className="modal-actions">
            <button
              className="secondary-button"
              type="button"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              className="primary-button"
              type="submit"
              disabled={submitting}
            >
              {submitting
                ? "Saving…"
                : isPurchase
                  ? "Record purchase"
                  : "Record consumption"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
