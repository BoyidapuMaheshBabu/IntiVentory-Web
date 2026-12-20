import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { CategorySlug } from "../lib/categories";
import { supabase } from "../lib/supabase";

type Dimension = "mass" | "liquid" | "count";

type FormErrors = {
  name?: string;
  dimension?: string;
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

const BASE_UNIT_BY_DIMENSION: Record<Dimension, string> = {
  mass: "g",
  liquid: "ml",
  count: "units",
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
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);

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
    clearError("dimension");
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
    }

    if (!trimmedName || nameLength > MAX_NAME_GRAPHEMES || !dimension) {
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
        p_unit: BASE_UNIT_BY_DIMENSION[dimension],
      });

      if (error) {
        if (error.message.includes("already exists")) {
          setErrors({ name: DUPLICATE_NAME_MESSAGE });
        } else {
          setErrors({ form: GENERIC_ERROR_MESSAGE });
        }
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
