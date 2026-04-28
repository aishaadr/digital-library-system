import { LibraryItem } from "../models/LibraryItem";
import { Member } from "../models/Member";
import { LoanRecord } from "../models/LoanRecord";
import type { Borrowable } from "../interfaces/Borrowable";
import type { ItemCategory, MemberStats, CatalogSummary } from "../types";

function isBorrowable(item: LibraryItem): item is LibraryItem & Borrowable {
  return (
    typeof (item as unknown as Record<string, unknown>)["isAvailable"] === "function" &&
    typeof (item as unknown as Record<string, unknown>)["borrow"] === "function" &&
    typeof (item as unknown as Record<string, unknown>)["returnItem"] === "function" &&
    typeof (item as unknown as Record<string, unknown>)["getBorrowCount"] === "function"
  );
}

export class Library {
  public readonly name: string;
  private members: Map<string, Member>;
  private items: Map<string, LibraryItem>;
  private loanHistory: LoanRecord[];
  private loanCounter: number;

  constructor(name: string) {
    this.name = name;
    this.members = new Map();
    this.items = new Map();
    this.loanHistory = [];
    this.loanCounter = 0;
  }

  public addItem(item: LibraryItem): void {
    if (this.items.has(item.itemId)) {
      throw new Error(`Item dengan ID '${item.itemId}' sudah ada.`);
    }
    this.items.set(item.itemId, item);
  }

  public registerMember(member: Member): void {
    if (this.members.has(member.memberId)) {
      throw new Error(`Anggota dengan ID '${member.memberId}' sudah terdaftar.`);
    }
    this.members.set(member.memberId, member);
  }

  public findItem(itemId: string): LibraryItem {
    const item = this.items.get(itemId);
    if (!item) throw new Error(`Item dengan ID '${itemId}' tidak ditemukan.`);
    return item;
  }

  public findMember(memberId: string): Member {
    const member = this.members.get(memberId);
    if (!member) throw new Error(`Anggota dengan ID '${memberId}' tidak ditemukan.`);
    return member;
  }

  public searchItems(keyword: string): LibraryItem[] {
    const lower = keyword.toLowerCase();
    return Array.from(this.items.values()).filter(item =>
      item.getTitle().toLowerCase().includes(lower)
    );
  }

  public filterByCategory(category: ItemCategory): LibraryItem[] {
    return Array.from(this.items.values()).filter(item => item.getCategory() === category);
  }

  public sortByYear(descending: boolean = false): LibraryItem[] {
    return Array.from(this.items.values()).slice().sort((a, b) =>
      descending ? b.getYear() - a.getYear() : a.getYear() - b.getYear()
    );
  }

  public getCatalogSummary(): CatalogSummary {
    const byCategory = new Map<ItemCategory, number>();
    for (const item of this.items.values()) {
      const cat = item.getCategory();
      byCategory.set(cat, (byCategory.get(cat) ?? 0) + 1);
    }
    return { total: this.items.size, byCategory };
  }

  public borrowItem(memberId: string, itemId: string, borrowDate?: Date): LoanRecord {
    const member = this.findMember(memberId);
    const item = this.findItem(itemId);

    if (!member.canBorrow()) {
      throw new Error(`Tidak dapat meminjam, batas pinjam aktif (${Member.MAX_LOANS} item) sudah tercapai.`);
    }

    if (!isBorrowable(item)) {
      throw new Error(`Item ini tidak dapat dipinjam. Buku digital dapat diakses langsung tanpa peminjaman.`);
    }

    if (!item.isAvailable()) {
      throw new Error(`Item tidak tersedia, stok habis.`);
    }

    item.borrow();
    member.addLoan(itemId);

    this.loanCounter++;
    const loanId = `LN-${String(this.loanCounter).padStart(4, "0")}`;
    const record = new LoanRecord(loanId, memberId, itemId, borrowDate);
    this.loanHistory.push(record);
    return record;
  }

  public returnItem(memberId: string, itemId: string): LoanRecord {
    const member = this.findMember(memberId);
    this.findItem(itemId);

    if (!member.hasActiveLoan(itemId)) {
      throw new Error(`Anggota ini tidak memiliki pinjaman aktif untuk item tersebut.`);
    }

    const record = this.loanHistory
      .slice()
      .reverse()
      .find(r => r.memberId === memberId && r.itemId === itemId && !r.isReturned());

    if (!record) {
      throw new Error(`Catatan pinjaman tidak ditemukan.`);
    }

    record.markReturned();
    member.removeLoan(itemId);

    const item = this.findItem(itemId);
    if (isBorrowable(item)) {
      item.returnItem();
    }

    return record;
  }

  public getActiveLoans(): LoanRecord[] {
    return this.loanHistory.filter(r => !r.isReturned());
  }

  public getOverdueLoans(dueDays: number): LoanRecord[] {
    return this.getActiveLoans().filter(r => r.getDaysOverdue(dueDays) > 0);
  }

  public getMemberStats(memberId: string): MemberStats {
    const member = this.findMember(memberId);
    const memberRecords = this.loanHistory.filter(r => r.memberId === memberId);
    const totalBorrowed = memberRecords.length;
    const activeLoans = member.getActiveLoanCount();
    const totalFine = memberRecords
      .filter(r => !r.isReturned())
      .reduce((sum, r) => sum + r.getFine(7, 1000), 0);
    return { memberId, name: member.getName(), totalBorrowed, activeLoans, totalFine };
  }

  public getMostBorrowedItems(topN: number): LibraryItem[] {
    return Array.from(this.items.values())
      .filter(item => isBorrowable(item))
      .slice()
      .sort((a, b) => {
        const aCount = (a as LibraryItem & Borrowable).getBorrowCount();
        const bCount = (b as LibraryItem & Borrowable).getBorrowCount();
        return bCount - aCount;
      })
      .slice(0, topN);
  }

  public getTotalFines(dueDays: number, ratePerDay: number): number {
    return this.getActiveLoans().reduce((sum, r) => sum + r.getFine(dueDays, ratePerDay), 0);
  }
}
