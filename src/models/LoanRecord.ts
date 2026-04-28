export class LoanRecord {
    public readonly loanId: string;
    public readonly memberId: string;
    public readonly itemId: string;
    public readonly borrowDate: Date;
    private returnDate: Date | null;
  
    constructor(loanId: string, memberId: string, itemId: string, borrowDate?: Date) {
      this.loanId = loanId;
      this.memberId = memberId;
      this.itemId = itemId;
      this.borrowDate = borrowDate ?? new Date();
      this.returnDate = null;
    }
  
    public isReturned(): boolean {
      return this.returnDate !== null;
    }
  
    public markReturned(date?: Date): void {
      if (this.returnDate !== null) {
        throw new Error(`Pinjaman '${this.loanId}' sudah dikembalikan sebelumnya.`);
      }
      this.returnDate = date ?? new Date();
    }
  
    public getDaysOverdue(dueDays: number): number {
      const endDate = this.returnDate ?? new Date();
      const msPerDay = 1000 * 60 * 60 * 24;
      const daysBorrowed = Math.floor((endDate.getTime() - this.borrowDate.getTime()) / msPerDay);
      return Math.max(0, daysBorrowed - dueDays);
    }
  
    public getFine(dueDays: number, ratePerDay: number): number {
      return this.getDaysOverdue(dueDays) * ratePerDay;
    }
  }