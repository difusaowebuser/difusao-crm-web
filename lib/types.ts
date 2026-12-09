export interface Customer {
  id: string;
  name: string;
  phone?: string | null;
  email?: string | null;
  createdAt: string;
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
