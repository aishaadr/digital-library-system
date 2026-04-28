import { LibraryItem } from "./LibraryItem";
import type { Borrowable } from "../interfaces/Borrowable";
import type { ItemCategory } from "../types";

export class Magazine extends LibraryItem implements Borrowable {
  private publisher: string;
  public readonly issueNumber: number;
  private available: boolean;
  private borrowCount: number;

  constructor(itemId: string, title: string, year: number, publisher: string, issueNumber: number) {
    super(itemId, title, year);
    this.publisher = publisher;
    this.issueNumber = issueNumber;
    this.available = true;
    this.borrowCount = 0;
    Object.defineProperty(this, "issueNumber", { writable: false, configurable: false });
  }

  public isAvailable(): boolean { return this.available; }

  public borrow(): boolean {
    if (!this.available) return false;
    this.available = false;
    this.borrowCount++;
    return true;
  }

  public returnItem(): void { this.available = true; }
  public getBorrowCount(): number { return this.borrowCount; }
  public getCategory(): ItemCategory { return "magazine"; }
  public getDescription(): string {
    return `${this.title} Issue #${this.issueNumber} by ${this.publisher}`;
  }
}
