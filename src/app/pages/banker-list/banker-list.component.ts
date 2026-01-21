import { Component } from '@angular/core';
import {Router,RouterLink} from '@angular/router';
import { CommonModule } from '@angular/common';
import { LoanService } from '../../service/loan.service';
import { AuthService } from '../../service/auth.service';
@Component({
  selector: 'app-banker-list',
  imports: [CommonModule,RouterLink],
  templateUrl: './banker-list.component.html',
  styleUrl: './banker-list.component.css'
})
export class BankerListComponent {
  analytics: any = {
    monthlyLoans: 0,
    totalCustomers: 0,
    approvedLoans: 0,
    approvalRate: 0,
    topLoanType: '',
    categoryBreakdown: []
  };

  constructor(
    private loanService: LoanService,
    private auth: AuthService,
    private router: Router
  ) {}

  get isAdmin(): boolean {
    return this.auth.isAdmin();
  }

  ngOnInit(): void {
    this.loadAnalytics();
  }

  loadAnalytics(): void {
    const loans = this.loanService.getAllLoans();
    const customers = this.loanService.getCustomersFromLoans();

    const currentMonth = new Date().getMonth();

    const monthlyLoans = loans.filter(
      l => new Date(l.appliedDate).getMonth() === currentMonth
    );

    const approved = loans.filter(l => l.status === 'Approved');

    const categoryMap: any = {};
    loans.forEach(l => {
      categoryMap[l.loanType] = (categoryMap[l.loanType] || 0) + 1;
    });

    const categories = Object.keys(categoryMap).map(key => ({
      type: key,
      count: categoryMap[key]
    }));

    const topCategory = categories.sort((a, b) => b.count - a.count)[0];

    this.analytics = {
      monthlyLoans: monthlyLoans.length,
      totalCustomers: customers.length,
      approvedLoans: approved.length,
      approvalRate: loans.length
        ? Math.round((approved.length / loans.length) * 100)
        : 0,
      topLoanType: topCategory?.type || 'N/A',
      categoryBreakdown: categories
    };
  }

  goToCustomers(): void {
    this.router.navigate(['/customerlist']);
  }

  goToLoans(): void {
    this.router.navigate(['/loanapplicationlist']);
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
