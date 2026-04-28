import { LibraryItem } from "./LibraryItem";
import type { ItemCategory } from "../types";

export class DigitalBook extends LibraryItem {
  private author: string;
  public readonly fileUrl: string;

  constructor(itemId: string, title: string, year: number, author: string, fileUrl: string) {
    super(itemId, title, year);
    this.author = author;
    this.fileUrl = fileUrl;
  }

  public getAuthor(): string {
    return this.author;
  }

  public getCategory(): ItemCategory {
    return "digital";
  }

  public getDescription(): string {
    return `${this.title} by ${this.author} - ${this.fileUrl}`;
  }
}