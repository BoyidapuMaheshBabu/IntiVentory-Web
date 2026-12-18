import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { CategorySlug } from "../lib/categories";
import { supabase } from "../lib/supabase";

type Dimension = "mass" | "liquid" | "count";

type FormErrors = {
  name?: string;
  dimension?: string;
  unit?: string;
  form?: string;
};

type AddProductFormProps = {
  categorySlug: CategorySlug;
  categoryName: string;
  onClose: () => void;
  onCreated: () => void;
};

const MAX_NAME_GRAPHEMES = 40;
const DUPLICATE_NAME_MESSAGE =
  "A product with this name already exists in this category.";
const GENERIC_ERROR_MESSAGE = "We couldn’t add this product. Please try again.";

const DIMENSION_OPTIONS: { value: Dimension; label: string }[] = [
  { value: "mass", label: "Mass" },
  { value: "liquid", label: "Liquid" },
  { value: "count", label: "Count" },
];

const UNITS_BY_DIMENSION: Record<Dimension, readonly string[]> = {
  mass: ["g", "kg"],
  liquid: ["ml", "L"],
  count: ["units"],
};

const graphemeSegmenter =
  typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null;

export function countGraphemes(value: string): number {
  if (!graphemeSegmenter) {
    return Array.from(value).length;
  }

  return Array.from(graphemeSegmenter.segment(value)).length;
}

export function AddProductForm({
  categorySlug,
  categoryName,
  onClose,
  onCreated,
}: AddProductFormProps) {
  const [name, setName] = useState("");
  const [dimension, setDimension] = useState<Dimension | "">("");
  const [unit, setUnit] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const unitOptions = dimension ? UNITS_BY_DIMENSION[dimension] : [];

  useEffect(() => {
    nameInputRef.current?.focus();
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

  function clearError(key: keyof FormErrors) {
    setErrors((previous) => {
      if (!previous[key]) return previous;

      const next = { ...previous };
      delete next[key];

      return next;
    });
  }

  function handleDimensionChange(nextDimension: Dimension) {
    setDimension(nextDimension);
    setUnit((currentUnit) =>
      UNITS_BY_DIMENSION[nextDimension].includes(currentUnit) ? currentUnit : "",
    );
    clearError("dimension");
    clearError("unit");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const trimmedName = name.trim();
    const nameLength = countGraphemes(trimmedName);
    const nextErrors: FormErrors = {};

    if (!trimmedName) {
      nextErrors.name = "Enter a product name.";
    } else if (nameLength > MAX_NAME_GRAPHEMES) {
      nextErrors.name = `Product name must be ${MAX_NAME_GRAPHEMES} characters or fewer.`;
    }

    if (!dimension) {
      nextErrors.dimension = "Choose a dimension.";
    } else if (!unit || !UNITS_BY_DIMENSION[dimension].includes(unit)) {
      nextErrors.unit = "Choose a unit.";
    }

    if (
      !trimmedName ||
      nameLength > MAX_NAME_GRAPHEMES ||
      !dimension ||
      !unit ||
      !UNITS_BY_DIMENSION[dimension].includes(unit)
    ) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});

    try {
      if (!supabase) {
        setErrors({ form: GENERIC_ERROR_MESSAGE });
        setSubmitting(false);
        return;
      }

      const { error } = await supabase.rpc("create_product", {
        p_name: trimmedName,
        p_category: categorySlug,
        p_dimension: dimension,
        p_unit: unit,
      });

      if (error) {
        setErrors({
          name: error.message.includes("already exists")
            ? DUPLICATE_NAME_MESSAGE
            : undefined,
          form: error.message.includes("already exists")
            ? undefined
            : GENERIC_ERROR_MESSAGE,
        });
        setSubmitting(false);
        return;
      }

      onCreated();
    } catch {
      setErrors({ form: GENERIC_ERROR_MESSAGE });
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
        aria-labelledby="add-product-title"
      >
        <header className="modal-header">
          <div>
            <p className="modal-eyebrow">New product</p>
            <h2 className="modal-title" id="add-product-title">
              Add a product
            </h2>
          </div>
          <button
            className="modal-close"
            type="button"
            onClick={onClose}
            aria-label="Close add product form"
          >
            ×
          </button>
        </header>

        <form
          className="add-product-form"
          onSubmit={handleSubmit}
          aria-busy={submitting}
          noValidate
        >
          <div className="field-group">
            <span className="form-static-label">Category</span>
            <p className="form-static-value">{categoryName}</p>
          </div>

          <div className="field-group">
            <label htmlFor="product-name">Product name</label>
            <input
              ref={nameInputRef}
              id="product-name"
              name="product-name"
              type="text"
              autoComplete="off"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                clearError("name");
                clearError("form");
              }}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "product-name-error" : undefined}
            />
            {errors.name && (
              <p className="field-hint field-hint-error" id="product-name-error">
                {errors.name}
              </p>
            )}
          </div>

          <fieldset className="form-fieldset">
            <legend>Dimension</legend>
            <div className="dimension-options">
              {DIMENSION_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  className={
                    dimension === option.value
                      ? "dimension-option is-selected"
                      : "dimension-option"
                  }
                >
                  <input
                    type="radio"
                    name="dimension"
                    value={option.value}
                    checked={dimension === option.value}
                    onChange={() => handleDimensionChange(option.value)}
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
            {errors.dimension && (
              <p className="field-hint field-hint-error">{errors.dimension}</p>
            )}
          </fieldset>

          <div className="field-group">
            <label htmlFor="product-unit">Unit</label>
            <select
              id="product-unit"
              name="product-unit"
              value={unit}
              onChange={(event) => {
                setUnit(event.target.value);
                clearError("unit");
                clearError("form");
              }}
              disabled={!dimension || submitting}
            >
              <option value="">
                {dimension ? "Select a unit" : "Select a dimension first"}
              </option>
              {unitOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {errors.unit && (
              <p className="field-hint field-hint-error">{errors.unit}</p>
            )}
          </div>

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
            <button className="primary-button" type="submit" disabled={submitting}>
              {submitting ? "Adding…" : "Save product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
