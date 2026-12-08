export type Role = 'customer' | 'professional' | 'admin';
export type Category = 'home-repair' | 'beauty-grooming' | 'fitness';
export type Verification = 'verified' | 'pending' | 'flagged';
export type Status =
  | 'Pending'
  | 'Accepted'
  | 'Scheduled'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled';
export type Payment = 'Demo UPI' | 'Pay after service';
export type Area = { label: string; lat: number; lng: number };
export type Service = {
  id: string;
  name: string;
  price: number;
  duration: number;
  enabled: boolean;
  package?: boolean;
  description: string;
};
export type Schedule = {
  days: number[];
  start: string;
  end: string;
  blocked: string[];
  immediate: boolean;
};
export type Professional = {
  id: string;
  name: string;
  occupation: string;
  category: Category;
  area: string;
  radius: number;
  lat: number;
  lng: number;
  image: string;
  bio: string;
  skills: string[];
  experience: number;
  verification: Verification;
  phoneVerified: boolean;
  qualificationVerified: boolean;
  qualifications: string[];
  portfolio: string[];
  responseMinutes: number;
  services: Service[];
  schedule: Schedule;
  published: boolean;
};
export type Customer = {
  id: string;
  name: string;
  email: string;
  area: string;
  addresses: string[];
  preferences: Category[];
  saved: string[];
  viewed: string[];
};
export type Booking = {
  id: string;
  professionalId: string;
  customerId: string;
  category: Category;
  serviceId: string;
  serviceName: string;
  price: number;
  duration: number;
  commission: number;
  date: string;
  time: string;
  immediate: boolean;
  address: string;
  notes: string;
  payment: Payment;
  status: Status;
  createdAt: string;
  completedAt?: string;
  history: { status: Status; at: string; note?: string }[];
};
export type Review = {
  id: string;
  bookingId: string;
  professionalId: string;
  customerId: string;
  rating: number;
  comment: string;
  at: string;
  hidden?: boolean;
};
export type Message = {
  id: string;
  sender: Role | 'system';
  text: string;
  at: string;
};
export type Conversation = {
  id: string;
  customerId: string;
  professionalId: string;
  messages: Message[];
  unreadCustomer: boolean;
  unreadProfessional: boolean;
};
export type Notice = {
  id: string;
  recipient: string;
  title: string;
  detail: string;
  href: string;
  at: string;
  read: boolean;
};
export type Dispute = {
  id: string;
  professionalId: string;
  customerId: string;
  bookingId?: string;
  description: string;
  status: 'Open' | 'Reviewing' | 'Resolved';
  at: string;
};
export type DemoState = {
  role: Role;
  customerId: string;
  professionalId: string;
  area: string;
  compare: string[];
  latestBooking?: string;
  customers: Customer[];
  professionals: Professional[];
  bookings: Booking[];
  reviews: Review[];
  conversations: Conversation[];
  notices: Notice[];
  disputes: Dispute[];
  views: Record<string, number>;
  settings: {
    commission: number;
    enabledCategories: Category[];
    categoryNames: Partial<Record<Category, string>>;
    requestsOpen: boolean;
  };
};
export type BookingRequest = Pick<
  Booking,
  | 'professionalId'
  | 'serviceId'
  | 'date'
  | 'time'
  | 'address'
  | 'notes'
  | 'payment'
  | 'immediate'
>;
