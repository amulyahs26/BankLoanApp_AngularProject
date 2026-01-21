import { Component } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule, FormGroup } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router} from '@angular/router';

import { LoanService } from '../../service/loan.service';
import { Loan } from '../../models/loan.model';
import { AuthService } from '../../service/auth.service';
import { CustomerNavbarComponent } from '../../components/customer-navbar/customer-navbar.component';

@Component({
  selector: 'app-new-loan-form',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, CustomerNavbarComponent],
  templateUrl: './new-loan-form.component.html',
  styleUrl: './new-loan-form.component.css'
})
export class NewLoanFormComponent {

  loanForm!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private loanService: LoanService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loanForm = this.fb.group({
      customerName: ['', Validators.required],
      loanType: ['', Validators.required],
      amount: ['', [Validators.required, Validators.min(10000)]],
      duration: ['', Validators.required]
    });

    const fullName = this.authService.getCustomerFullName();
    if (fullName) {
      this.loanForm.patchValue({ customerName: fullName });
      this.loanForm.get('customerName')?.disable();
    }
  }

  submit(): void {
    if (this.loanForm.invalid) return;

    const customerId = this.authService.requireCustomerId();

    const loan: Loan = {
      id: Date.now(),
      customerId,
      customerName: this.loanForm.getRawValue().customerName,
      accountNumber: 'AC' + customerId,

      loanType: this.loanForm.value.loanType,
      loanAmount: Number(this.loanForm.value.amount),
      interestRate: 8.5,
      tenureMonths: Number(this.loanForm.value.duration) * 12,

      emi: this.calculateEmi(
        Number(this.loanForm.value.amount),
        8.5,
        Number(this.loanForm.value.duration) * 12
      ),

      totalPaid: 0,
      remainingAmount: Number(this.loanForm.value.amount),
      status: 'Applied',
      appliedDate: new Date()
    };

    try {
      this.loanService.addLoan(loan);
      this.router.navigate(['/myloans']);
    } catch (e: any) {
      alert(e?.message || 'Unable to submit loan application');
    }
  }

  calculateEmi(amount: number, rate: number, months: number): number {
    const r = rate / 12 / 100;
    return Math.round(
      (amount * r * Math.pow(1 + r, months)) /
      (Math.pow(1 + r, months) - 1)
    );
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}

