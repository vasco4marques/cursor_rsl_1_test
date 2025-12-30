export enum SizeKind {
  SMALL = 'Small',
  REGULAR = 'REG',
  LARGE = 'Large',
  EXTRALARGE = 'ExtraLarge',
}

export enum UserRoleKind {
  ADMIN = 'Admin',
  MANAGER = 'Manager',
  OPERATOR = 'Operator',
  CUSTOMER = 'Customer',
}

export enum InvoiceStatusKind {
  PENDING = 'PEND',
  APPROVED = 'Approved',
  REJECTED = 'REJ',
  ISSUED = 'Issued',
  PAID = 'Paid',
  DELETED = 'Deleted',
}

export enum VATRateKind {
  STANDARD = 'Standard',
  REDUCED = 'Reduced',
  SPECIAL = 'Special',
}

export interface VAT {
  Code: number;
  Rate: VATRateKind;
  Name: string;
  Value: number;
}

export interface Product {
  ID: number;
  Name: string;
  Description?: string;
  VATCode: number;
  VATCode_detail?: VAT;
  VATValue: number;
  Value: number;
  ValueWithVAT: number;
  size?: SizeKind;
}

export interface Customer {
  ID: number;
  Name: string;
  fiscalID: string;
  BankID?: string;
  email?: string;
  phone: string;
  image?: string;
  address?: string;
  additional_contact?: string;
}

export interface CustomerVIP extends Customer {
  discountRate: number;
}

export interface InvoiceLine {
  ID: number;
  invoiceID: number;
  order: number;
  productID: number;
  productID_detail?: Product;
  quantity: number;
  productVAT: number;
  productPrice: number;
  Value: number;
  ValueWithVAT: number;
}

export interface Invoice {
  ID: number;
  customer: number;
  customer_detail?: Customer;
  creationDate: string;
  approvalDate?: string;
  dateIssue?: string;
  paidDate?: string;
  Status: InvoiceStatusKind;
  Value: number;
  ValueWithVAT: number;
  lines?: InvoiceLine[];
}

export interface ClosedInvoice {
  ID: number;
  customerID: number;
  customerID_detail?: Customer;
  dateCreation: string;
  dateApproval?: string;
  datePaid?: string;
  dateDeleted?: string;
  totalValueWithoutVAT: number;
  totalValueWithVAT: number;
}

export interface User {
  ID: number;
  login: string;
  password?: string;
  firsName: string;
  lastName: string;
  email: string;
  active: boolean;
  userRole: UserRoleKind;
}

