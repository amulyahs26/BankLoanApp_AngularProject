import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LoanService } from '../../service/loan.service';
import { Loan } from '../../models/loan.model';
import { AuthService } from '../../service/auth.service';

@Component({
  selector: 'app-loan-application-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './loan-application-list.component.html',
  styleUrl: './loan-application-list.component.css'
})
export class LoanApplicationListComponent implements OnInit {

  loans: Loan[] = [];

  statusFilter: 'all' | Loan['status'] = 'all';
  searchTerm = '';

  constructor(
    private loanService: LoanService,
    private authService: AuthService,
    private router: Router
  ) {}
  
  ngOnInit(): void {
    this.loadLoans();
  }

  loadLoans(): void {
    this.loans = this.loanService.getAllLoans();
  }

  get filteredLoans(): Loan[] {
    const term = this.searchTerm.trim().toLowerCase();
    return this.loans.filter(l => {
      const matchesStatus = this.statusFilter === 'all' ? true : l.status === this.statusFilter;
      const matchesSearch = !term
        ? true
        : (
            String(l.customerId).includes(term) ||
            l.customerName.toLowerCase().includes(term) ||
            l.accountNumber.toLowerCase().includes(term) ||
            l.loanType.toLowerCase().includes(term)
          );
      return matchesStatus && matchesSearch;
    });
  }

  get stats() {
    return {
      total: this.loans.length,
      applied: this.loans.filter(l => l.status === 'Applied').length,
      approved: this.loans.filter(l => l.status === 'Approved').length,
      rejected: this.loans.filter(l => l.status === 'Rejected').length,
      closed: this.loans.filter(l => l.status === 'Closed').length
    };
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);

  }
  approve(loanId: number): void {
    this.loanService.approveLoan(loanId);
    this.loadLoans();
  }
  goToLoans(): void {
    this.router.navigate(['/loanapplicationlist']);
  }
  reject(loanId: number): void {
    this.loanService.rejectLoan(loanId);
    this.loadLoans();
  }

  canTakeAction(loan: Loan): boolean {
    return loan.status === 'Applied';
  }
  goToCustomers(): void {
    this.router.navigate(['/customerlist']);
  }
  back(): void {
    this.router.navigate(['/bankerlist']);
  }
}
