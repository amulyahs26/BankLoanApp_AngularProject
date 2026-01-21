export interface Customer {
  id: number;
  name: string;
  accountNumber: string;
  status: 'Pending' | 'Approved';
}
