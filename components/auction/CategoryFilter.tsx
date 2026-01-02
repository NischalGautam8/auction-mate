"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CATEGORIES } from "@/lib/constants";

interface CategoryFilterProps {
  selectedCategory?: string;
  onSelectCategory: (category: string | undefined) => void;
}

export function CategoryFilter({
  selectedCategory,
  onSelectCategory,
}: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant={!selectedCategory ? "default" : "outline"}
        size="sm"
        onClick={() => onSelectCategory(undefined)}
        className="rounded-full"
      >
        <span className="mr-1">🏠</span>
        All Items
      </Button>
      {CATEGORIES.map((category) => (
        <Button
          key={category.value}
          variant={selectedCategory === category.value ? "default" : "outline"}
          size="sm"
          onClick={() => onSelectCategory(category.value)}
          className="rounded-full"
        >
          <span className="mr-1">{category.icon}</span>
          {category.label}
        </Button>
      ))}
    </div>
  );
}
