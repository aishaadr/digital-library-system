import { LibraryItem } from "./LibraryItem";
import type { Borrowable } from "../interfaces/Borrowable";
import type { ItemCategory } from "../types";

export class Book extends LibraryItem implements Borrowable {
  private author: string;
  private totalCopies: number;
  private availableCopies: number;
  private borrowCount: number;

  constructor(itemId: string, title: string, year: number, author: string, totalCopies: number) {
    super(itemId, title, year);
    this.author = author;
    this.totalCopies = totalCopies;
    this.availableCopies = totalCopies;
    this.borrowCount = 0;
  }

  public getAuthor(): string { return this.author; }
  public getAvailableCopies(): number { return this.availableCopies; }
  public isAvailable(): boolean { return this.availableCopies > 0; }

  public borrow(): boolean {
    if (!this.isAvailable()) return false;
    this.availableCopies--;
    this.borrowCount++;
    return true;
  }

  public returnItem(): void {
    if (this.availableCopies < this.totalCopies) {
      this.availableCopies++;
    }
  }

  public getBorrowCount(): number { return this.borrowCount; }
  public getCategory(): ItemCategory { return "book"; }
  public getDescription(): string {
    return `${this.title} by ${this.author} (${this.availableCopies}/${this.totalCopies} available)`;
  }
}
