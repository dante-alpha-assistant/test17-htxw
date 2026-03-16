export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  status: 'Lead' | 'Active' | 'Inactive';
  notes?: string;
  created_at: string;
  updated_at: string;
  user_id?: string;
}

export interface Deal {
  id: string;
  title: string;
  customer_id?: string;
  customer?: Customer;
  value: number;
  stage: 'Lead' | 'Prospect' | 'Proposal' | 'Negotiation' | 'Won' | 'Lost';
  close_date?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  user_id?: string;
}

export interface Activity {
  id: string;
  type: 'Call' | 'Email' | 'Meeting' | 'Note';
  title: string;
  customer_id?: string;
  customer?: Customer;
  deal_id?: string;
  status: 'Pending' | 'Done';
  scheduled_at?: string;
  notes?: string;
  created_at: string;
  user_id?: string;
}
