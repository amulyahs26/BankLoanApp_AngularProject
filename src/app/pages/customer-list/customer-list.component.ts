import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { LoanService } from '../../service/loan.service';
import { AuthService } from '../../service/auth.service';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

@Component({
  selector: 'app-customer-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './customer-list.component.html',
  styleUrls: ['./customer-list.component.css']
})
export class CustomerListComponent implements OnInit {

  customers: any[] = [];           // all customers
  filteredCustomers: any[] = [];   // filtered / sorted

  page: number = 1;
  pageSize: number = 5;

  constructor(
    private loanService: LoanService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.refresh();
  }

  refresh(): void {
    this.customers = this.loanService.getCustomersFromLoans();
    this.filteredCustomers = [...this.customers];
    this.page = 1;
  }

  get stats() {
    return {
      totalCustomers: this.customers.length,
      activeLoans: this.customers.reduce((sum, c) => sum + (c.activeLoans || 0), 0),
      approvedCustomers: this.customers.filter(c => c.status === 'Approved').length,
      pendingCustomers: this.customers.filter(c => c.status === 'Applied').length
    };
  }

  // Navigate back
  back(): void {
    this.router.navigate(['/bankerlist']);
  }

  // Click row → view customer details
  viewCustomer(customer: any): void {
    this.router.navigate(['/customer-details', customer.id]);
  }

  // Sort by status
  sortStatus(event: Event): void {
    const status = (event.target as HTMLSelectElement).value;
    if (status === 'all') {
      this.filteredCustomers = [...this.customers];
    } else {
      this.filteredCustomers = this.customers.filter(c => c.status === status);
    }
    this.page = 1; // reset page
  }

  // Search by name or account
  search(event: Event): void {
    const term = (event.target as HTMLInputElement).value.toLowerCase();
    this.filteredCustomers = this.customers.filter(c =>
      c.name.toLowerCase().includes(term) ||
      c.accountNumber.toLowerCase().includes(term)
    );
    this.page = 1;
  }
  
  // Pagination helpers
  get pagedCustomers() {
    const start = (this.page - 1) * this.pageSize;
    return this.filteredCustomers.slice(start, start + this.pageSize);
  }

  totalPages(): number {
    return Math.ceil(this.filteredCustomers.length / this.pageSize);
  }

  setPage(p: number) {
    if (p >= 1 && p <= this.totalPages()) {
      this.page = p;
    }
  }
  

  // Export table to PDF
  exportToPDF(): void {
    const DATA: any = document.getElementById('customerTable');
    if (DATA) {
      html2canvas(DATA).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const imgProps = pdf.getImageProperties(imgData);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save('customers.pdf');
      });
    }
  }
  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
  goToLoans(): void {
    this.router.navigate(['/loanapplicationlist']);
  }
  goToCustomers(): void {
    this.router.navigate(['/customerlist']);
  }
}
