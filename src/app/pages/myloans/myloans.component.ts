import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router} from '@angular/router';
import { LoanService } from '../../service/loan.service';
import { Loan } from '../../models/loan.model';
import { AuthService } from '../../service/auth.service';
import { CustomerNavbarComponent } from '../../components/customer-navbar/customer-navbar.component';

@Component({
  selector: 'app-my-loans',
  standalone: true,
  imports: [CommonModule, FormsModule, CustomerNavbarComponent],
  templateUrl: './myloans.component.html',
  styleUrl: './myloans.component.css'
})
export class MyLoansComponent implements OnInit {

  loans: Loan[] = [];

  payMonthsByLoanId: Record<number, number> = {};
  payAmountByLoanId: Record<number, number> = {};
  payModeByLoanId: Record<number, 'months' | 'amount'> = {};

  emiAmount: number | null = null;
  emiMonths: number | null = null;
  emiRate: number = 8.5;
  emiResult: number | null = null;

  constructor(
    private loanService: LoanService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadMyLoans();
  }

  loadMyLoans(): void {
    const customerId = this.authService.requireCustomerId();
    this.loans = this.loanService.getLoansByCustomer(customerId);
  }

  payByMonths(loan: Loan): void {
    const rawMonths = Number(this.payMonthsByLoanId[loan.id]);
    const months = Math.floor(rawMonths);
    if (!Number.isFinite(months) || months <= 0) {
      alert('Please enter valid months');
      return;
    }

    const maxMonths = this.getMaxPayableMonths(loan);
    if (months > maxMonths) {
      alert(`You can pay maximum ${maxMonths} month(s) for this loan based on the remaining amount.`);
      return;
    }

    this.loanService.payEmiByMonths(loan.id, months);
    this.loadMyLoans();
  }

  payByAmount(loan: Loan): void {
    const rawAmount = Number(this.payAmountByLoanId[loan.id]);
    if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
      alert('Please enter valid amount');
      return;
    }

    const remaining = Number(loan.remainingAmount);
    const payAmount = Math.min(rawAmount, Number.isFinite(remaining) ? remaining : rawAmount);
    const ok = confirm(`Confirm payment of ₹${payAmount.toLocaleString('en-IN')} ?`);
    if (!ok) return;

    this.loanService.payAmount(loan.id, payAmount);
    this.loadMyLoans();
  }

  getPaymentMode(loan: Loan): 'months' | 'amount' {
    return this.payModeByLoanId[loan.id] || 'amount';
  }

  getMaxPayableMonths(loan: Loan): number {
    const emi = Number(loan.emi);
    const remaining = Number(loan.remainingAmount);
    if (!Number.isFinite(emi) || emi <= 0) return 0;
    if (!Number.isFinite(remaining) || remaining <= 0) return 0;
    return Math.max(1, Math.ceil(remaining / emi));
  }

  getPayAmountPreview(loan: Loan): number {
    const months = Math.floor(Number(this.payMonthsByLoanId[loan.id] || 0));
    if (!Number.isFinite(months) || months <= 0) return 0;
    const emi = Number(loan.emi);
    const remaining = Number(loan.remainingAmount);
    if (!Number.isFinite(emi) || emi <= 0) return 0;
    if (!Number.isFinite(remaining) || remaining <= 0) return 0;
    return Math.min(emi * months, remaining);
  }

  getProgress(loan: Loan): number {
    return Math.round(
      ((loan.loanAmount - loan.remainingAmount) / loan.loanAmount) * 100
    );
  }

  calculateEmi(): void {
    if (!this.emiAmount || !this.emiMonths || this.emiAmount <= 0 || this.emiMonths <= 0 || this.emiRate <= 0) {
      this.emiResult = null;
      return;
    }

    const r = this.emiRate / 12 / 100;
    this.emiResult = Math.round(
      (this.emiAmount * r * Math.pow(1 + r, this.emiMonths)) /
      (Math.pow(1 + r, this.emiMonths) - 1)
    );
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
