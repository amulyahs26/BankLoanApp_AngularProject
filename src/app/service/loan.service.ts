import { Injectable } from '@angular/core';
import { Loan } from '../models/loan.model';

@Injectable({
  providedIn: 'root'
})
export class LoanService {

  private storageKey = 'bank_loans';
  private loans: Loan[] = [];

  private readonly maxActiveLoansPerCustomer = 3;
  private readonly loanTypeAmountLimits: Record<string, number> = {
    'Personal Loan': 500000,
    'Home Loan': 5000000,
    'Education Loan': 2000000,
    'Business Loan': 3000000,
    'Vehicle Loan': 1500000
  };

  constructor() {
    this.loadFromStorage();
  }

  /* -------------------------------
     LOCAL STORAGE HANDLING
  -------------------------------- */
  private loadFromStorage(): void {
    const data = localStorage.getItem(this.storageKey);
    this.loans = data ? JSON.parse(data) : [];
  }

  private saveToStorage(): void {
    localStorage.setItem(this.storageKey, JSON.stringify(this.loans));
  }

  /* -------------------------------
     APPLY LOAN (Customer)
  -------------------------------- */
  addLoan(loan: Loan): void {
    const activeLoans = this.loans.filter(
      l => l.customerId === loan.customerId && (l.status === 'Applied' || l.status === 'Approved')
    );

    if (activeLoans.length >= this.maxActiveLoansPerCustomer) {
      throw new Error(
        `Bank policy: Maximum ${this.maxActiveLoansPerCustomer} active loans are allowed. Please close an existing loan to apply again.`
      );
    }

    const limit = this.loanTypeAmountLimits[loan.loanType];
    if (limit !== undefined && loan.loanAmount > limit) {
      throw new Error(
        `Bank policy: Max limit for ${loan.loanType} is ₹${limit.toLocaleString('en-IN')}. Please reduce the amount.`
      );
    }

    this.loans.push({
      ...loan,
      status: 'Applied',
      totalPaid: 0,
      remainingAmount: loan.loanAmount
    });
    this.saveToStorage();
  }

  payEmiByMonths(loanId: number, months: number): void {
    const loan = this.loans.find(l => l.id === loanId);
    if (!loan || loan.status !== 'Approved') return;
    if (!Number.isFinite(months) || months <= 0) return;

    const rawAmount = loan.emi * months;
    const amountToPay = Math.min(rawAmount, loan.remainingAmount);
    this.payEmi(loanId, amountToPay);
  }

  payAmount(loanId: number, amount: number): void {
    const loan = this.loans.find(l => l.id === loanId);
    if (!loan || loan.status !== 'Approved') return;
    this.payEmi(loanId, amount);
  }

  /* -------------------------------
     BANKER VIEW
  -------------------------------- */
  getAllLoans(): Loan[] {
    return [...this.loans];
  }

  approveLoan(loanId: number): void {
    const loan = this.loans.find(l => l.id === loanId);
    if (loan) {
      loan.status = 'Approved';
      this.saveToStorage();
    }
  }

  rejectLoan(loanId: number): void {
    const loan = this.loans.find(l => l.id === loanId);
    if (loan) {
      loan.status = 'Rejected';
      this.saveToStorage();
    }
  }

  /* -------------------------------
     CUSTOMER → MY LOANS
  -------------------------------- */
  getLoansByCustomer(customerId: number): Loan[] {
    return this.loans.filter(l => l.customerId === customerId);
  }

  /* -------------------------------
     EMI PAYMENT SIMULATION
  -------------------------------- */
  payEmi(loanId: number, amount: number): void {
    const loan = this.loans.find(l => l.id === loanId);
    if (!loan || loan.status !== 'Approved') return;

    const currentRemaining = Number(loan.remainingAmount);
    const currentPaid = Number(loan.totalPaid);
    const normalizedRemaining = Number.isFinite(currentRemaining) ? currentRemaining : Number(loan.loanAmount);
    const normalizedPaid = Number.isFinite(currentPaid) ? currentPaid : 0;

    const payment = Math.max(0, Math.min(Number(amount) || 0, normalizedRemaining));
    if (payment <= 0) return;

    loan.totalPaid = normalizedPaid + payment;
    loan.remainingAmount = normalizedRemaining - payment;

    if (loan.remainingAmount <= 0) {
      loan.remainingAmount = 0;
      loan.status = 'Closed';
    }

    this.saveToStorage();
  }

  /* -------------------------------
     BANKER → CUSTOMER LIST
  -------------------------------- */
  getCustomersFromLoans(): any[] {
    const map = new Map<number, any>();

    this.loans.forEach(loan => {
      if (!map.has(loan.customerId)) {
        map.set(loan.customerId, {
          id: loan.customerId,
          name: loan.customerName,
          accountNumber: 'AC' + loan.customerId,
          activeLoans: 0,
          status: loan.status
        });
      }

      if (loan.status === 'Approved') {
        map.get(loan.customerId).activeLoans++;
      }
    });

    return Array.from(map.values());
  }

  /* -------------------------------
     DASHBOARD ANALYTICS
  -------------------------------- */
  getLoanStats() {
    return {
      total: this.loans.length,
      approved: this.loans.filter(l => l.status === 'Approved').length,
      pending: this.loans.filter(l => l.status === 'Applied').length,
      rejected: this.loans.filter(l => l.status === 'Rejected').length
    };
  }
}
