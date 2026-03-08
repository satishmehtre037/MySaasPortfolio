export type InvoiceStatus = "pending" | "paid" | "overdue";

export interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  address?: string;
  created_at: string;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  client_id: string;
  description: string;
  amount: number;
  tax_rate: number;
  tax_amount: number;
  total_amount: number;
  due_date: string;
  status: InvoiceStatus;
  created_at: string;
  client?: Client;
}

export interface Payment {
  id: string;
  invoice_id: string;
  amount: number;
  payment_method: string;
  transaction_id?: string;
  payment_date: string;
  status: string;
}

export interface BusinessSettings {
  id: string;
  business_name: string;
  email: string;
  phone?: string;
  address?: string;
  upi_id: string;
  website?: string;
  bank_account_number?: string;
  ifsc_code?: string;
  bank_name?: string;
  bank_details?: string;
  logo_url?: string;
  created_at: string;
}
