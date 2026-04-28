import type { ItemCategory } from "../types";

export abstract class LibraryItem {
  public readonly itemId: string;
  protected title: string;
  protected year: number;

  constructor(itemId: string, title: string, year: number) {
    if (new.target === LibraryItem) {
      throw new Error("LibraryItem adalah abstract class dan tidak bisa diinstansiasi langsung.");
    }
    this.itemId = itemId;
    this.title = title;
    this.year = year;
    Object.defineProperty(this, "itemId", { writable: false, configurable: false });
  }

  public getTitle(): string { return this.title; }
  public getYear(): number { return this.year; }
  public abstract getCategory(): ItemCategory;
  public abstract getDescription(): string;

  public toString(): string {
    return `[${this.getCategory()}] ${this.itemId} - ${this.title} (${this.year})`;
  }
}
