import apiUrl from "./api";
import { normalizeLineBreaks } from "../utils/contentText";

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  // icon: string;
}

export interface BeliefBooks {
  id: number;
  book_name: string;
  categories: number;
  description: string;
  content: string;
  imageURL: string;
}

export const fallbackCategories: Category[] = [
  { id: 1, name: "Aqeedah", slug: "aqeedah", description: "Explore Islamic belief and foundational faith principles." },
  { id: 2, name: "Al-Quran", slug: "quran", description: "Learn about the Quran and its teachings." },
  { id: 3, name: "Fiqh", slug: "fiqh", description: "Understand practical Islamic rulings and everyday guidance." },
  { id: 4, name: "Hadith", slug: "hadith", description: "Study authentic guidance from the teachings of the Prophet." },
  { id: 5, name: "Islamic Ethics", slug: "islamic-ethics", description: "Learn Islamic values, character, and moral conduct." },
  { id: 6, name: "Islamic History", slug: "islamic-history", description: "Discover the history of Islam and Muslim civilization." },
  { id: 7, name: "Prophets", slug: "prophets", description: "Learn about the lives and messages of the prophets." },
  { id: 8, name: "Sahabah", slug: "sahabah", description: "Explore the lives of the companions of the Prophet." },
  { id: 9, name: "Seerah", slug: "seerah", description: "Study the life and biography of Prophet Muhammad." },
];

export async function getCategories(): Promise<Category[]> {
  try {
    const response = await fetch(apiUrl("/categories"));
    if (!response.ok) {
      throw new Error("Failed to load categories");
    }

    const result = await response.json();
    if (!Array.isArray(result.data) || result.data.length === 0) {
      return fallbackCategories;
    }

    return result.data.map((category: Category) => ({
      ...category,
      name: normalizeLineBreaks(category.name),
      description: normalizeLineBreaks(category.description),
    }));
  } catch (error) {
    console.warn("Using built-in Explore categories because the API is unavailable.", error);
    return fallbackCategories;
  }
}

export async function getBeliefList(): Promise<BeliefBooks[]> {
  const response = await fetch(apiUrl("/categories/belieflist"));
  if (!response.ok) {
    throw new Error("Failed to load belief books");
  }

  const result = await response.json();
  return result.data.map((book: BeliefBooks) => ({
    ...book,
    book_name: normalizeLineBreaks(book.book_name),
  }));
}