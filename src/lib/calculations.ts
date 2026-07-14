import { LineItem } from "./types";

export function lineTotal(item: LineItem): number {
  return item.quantity * item.rate;
}

export function subtotal(items: LineItem[]): number {
  return items.reduce((sum, item) => sum + lineTotal(item), 0);
}

export function taxAmount(items: LineItem[], taxRate: number): number {
  return subtotal(items) * (taxRate / 100);
}

export function total(items: LineItem[], taxRate: number): number {
  return subtotal(items) + taxAmount(items, taxRate);
}
