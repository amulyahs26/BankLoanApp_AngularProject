import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router,RouterLink } from '@angular/router';
import { CustomerNavbarComponent } from '../../components/customer-navbar/customer-navbar.component';
@Component({
  selector: 'app-home',
  imports: [FormsModule,CommonModule ,RouterLink, CustomerNavbarComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  customerName = 'Welcome Back'; // later you can load from auth service

  loans = [
    {
      name: 'Personal Loan',
      icon: 'fa fa-user',
      desc: 'Quick funds for personal needs'
    },
    {
      name: 'Home Loan',
      icon: 'fa fa-home',
      desc: 'Affordable housing loans'
    },
    {
      name: 'Education Loan',
      icon: 'fa fa-graduation-cap',
      desc: 'Invest in your future'
    },
    {
      name: 'Business Loan',
      icon: 'fa fa-briefcase',
      desc: 'Grow your business'
    }
  ];

  constructor(private router: Router) {}

  applyLoan(): void {
    this.router.navigate(['/newloanform']);
  }

  viewMyLoans(): void {
    this.router.navigate(['/loanapplicationlist']);
  }

  logout(): void {
    this.router.navigate(['/']);
  }
}
