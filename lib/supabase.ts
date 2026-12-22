import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export type QuoteRow = {
  id: string;
  number: string;
  quote_date: string;
  client: string;
  detail: string;
  total_cents: number;
  status: string;
};

export type ProjectRow = {
  id: string;
  name: string;
  address: string;
  start_date: string;
  end_date: string;
  progress: number;
  status: string;
  image_url: string | null;
  members: string[];
};

export type ExpenseRow = {
  id: string;
  supplier: string;
  title: string;
  project: string;
  expense_date: string;
  total_cents: number;
  status: string;
};

export type TimeEntryRow = {
  id: string;
  project: string;
  task: string;
  worker: string;
  entry_date: string;
  start_time: string | null;
  end_time: string | null;
  status: string;
};

type TableDefinition<Row, Insert> = {
  Row: Row;
  Insert: Insert;
  Update: Partial<Insert>;
  Relationships: [];
};

type Database = {
  public: {
    Tables: {
      dalicia_quotes: TableDefinition<QuoteRow, Omit<QuoteRow, 'id'>>;
      dalicia_projects: TableDefinition<ProjectRow, Omit<ProjectRow, 'id'>>;
      dalicia_expenses: TableDefinition<ExpenseRow, Omit<ExpenseRow, 'id'>>;
      dalicia_time_entries: TableDefinition<TimeEntryRow, Omit<TimeEntryRow, 'id'>>;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.SUPABASE_ANON_KEY;

export const supabase: SupabaseClient<Database> | null = supabaseUrl && supabaseKey
  ? createClient<Database>(supabaseUrl, supabaseKey)
  : null;
