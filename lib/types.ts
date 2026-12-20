export interface Customer {
  id: string;
  name: string;
  phone?: string | null;
  email?: string | null;
  createdAt: string;
}

export interface CustomerPurchase {
  id: string;
  customerId: string;
  amountCents: number;
  purchasedAt: string;
}

export interface CustomerSalesData {
  customer: Customer;
  purchases: CustomerPurchase[];
  totalCents: number;
  purchaseCount: number;
}

export interface CustomerPageData {
  items: Customer[];
  total: number;
  hasMore: boolean;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  amountCents: number;
  purchasedAt: string;
}

export interface OrderPageData {
  items: Order[];
  total: number;
  totalCents: number;
  hasMore: boolean;
}

export interface RfvCustomer {
  customerId: string;
  name: string;
  recencyDays: number;
  frequency: number;
  monetaryCents: number;
  r: number;
  f: number;
  m: number;
  segment: string;
  phone?: string | null;
}

export interface RfvCustomerPageData {
  items: RfvCustomer[];
  total: number;
  hasMore: boolean;
}

export interface RfvCell {
  r: number;
  f: number;
  segment: string;
  count: number;
  monetaryCents: number;
}

export interface RfvMatrixData {
  referenceDate: string;
  scoredCount: number;
  cells: RfvCell[];
  customers: RfvCustomer[];
  unscored: Customer[];
}
