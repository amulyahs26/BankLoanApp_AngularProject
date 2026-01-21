export interface Loan {
  id: number;
  customerId: number;
  customerName: string;
  accountNumber: string;

  loanType: string;
  loanAmount: number;
  interestRate: number;
  tenureMonths: number;

  emi: number;
  totalPaid: number;
  remainingAmount: number;

  status: 'Applied' | 'Approved' | 'Rejected' | 'Closed';
  appliedDate: Date;
}
