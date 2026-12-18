import type { ComponentType } from "react";
import {
  FoodIcon,
  HomeCareIcon,
  OthersIcon,
  PersonalCareIcon,
} from "../components/CategoryIcon";

export type CategorySlug =
  | "food_kitchen"
  | "home_care_cleaning"
  | "personal_care_cosmetics"
  | "others";

export type Category = {
  slug: CategorySlug;
  name: string;
  icon: ComponentType;
};

export const CATEGORIES: readonly Category[] = [
  {
    slug: "food_kitchen",
    name: "Food & Kitchen",
    icon: FoodIcon,
  },
  {
    slug: "home_care_cleaning",
    name: "Home Care & Cleaning",
    icon: HomeCareIcon,
  },
  {
    slug: "personal_care_cosmetics",
    name: "Personal Care & Cosmetics",
    icon: PersonalCareIcon,
  },
  {
    slug: "others",
    name: "Others",
    icon: OthersIcon,
  },
];

export function getCategory(slug: string | undefined): Category | undefined {
  return CATEGORIES.find((category) => category.slug === slug);
}
