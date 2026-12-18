import type { ComponentType } from "react";
import type { Category, CategorySlug } from "../lib/categories";

export function FoodIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 11h16l-1.4 8.2a2 2 0 0 1-2 1.8H7.4a2 2 0 0 1-2-1.8L4 11Z" />
      <path d="M3 11h18M8 7c0-1.4 1-2 1-3m4 3c0-1.4 1-2 1-3m3 3c0-1.4 1-2 1-3" />
    </svg>
  );
}

export function HomeCareIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m5 19 8-8m-5 10 9-9m-2-7 5 5M4 20l-1 1m11-16 2-2 4 4-2 2" />
      <path d="M15 3.5 17 2l5 5-1.5 2" />
    </svg>
  );
}

export function PersonalCareIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 4h8m-7 0V2h6v2m-8 4h10l1 13H6L7 8Z" />
      <path d="M10 12h4m-2-2v4" />
    </svg>
  );
}

export function OthersIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 8.5 12 4l8 4.5v9L12 22l-8-4.5v-9Z" />
      <path d="M4 8.5 12 13l8-4.5M12 13v9" />
    </svg>
  );
}

const SYMBOL_CLASS: Record<CategorySlug, string> = {
  food_kitchen: "symbol-food",
  home_care_cleaning: "symbol-home",
  personal_care_cosmetics: "symbol-personal",
  others: "symbol-others",
};

export function CategoryIcon({ category }: { category: Category }) {
  const Icon: ComponentType = category.icon;

  return (
    <span className={`category-symbol ${SYMBOL_CLASS[category.slug]}`} aria-hidden="true">
      <Icon />
    </span>
  );
}
