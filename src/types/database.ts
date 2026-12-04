import type { ResumeContent, ResumeStyle, ResumeTemplateId } from './resume';

export type UserRole = 'user' | 'admin';

export type PaymentPlan = 'single_pass' | 'monthly_pro';

export type PaymentStatus = 'pending' | 'approved' | 'rejected';

export type PaymentProviderId = 'manual_cliq' | 'paymob' | 'tap' | 'hyperpay';

export type AiActionType = 'summary' | 'experience_bullet' | 'project_bullet';

export type AppLocale = 'ar' | 'en';

export type ProfileRow = {
  id: string;
  email: string | null;
  full_name: string | null;
  role: UserRole;
  free_downloads_remaining: number;
  paid_download_credits: number;
  pro_expires_at: string | null;
  created_at: string;
  updated_at: string;
};

export type ResumeRow = {
  id: string;
  user_id: string;
  title: string;
  template: ResumeTemplateId;
  content: ResumeContent;
  style: ResumeStyle;
  created_at: string;
  updated_at: string;
};

export type PaymentRow = {
  id: string;
  user_id: string;
  plan: PaymentPlan;
  amount_jod: number;
  provider: PaymentProviderId;
  status: PaymentStatus;
  cliq_reference: string | null;
  sender_name: string | null;
  receipt_path: string | null;
  admin_notes: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type AiUsageLogRow = {
  id: string;
  user_id: string;
  action_type: AiActionType;
  language: AppLocale;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: {
          id: string;
          email?: string | null;
          full_name?: string | null;
          role?: UserRole;
          free_downloads_remaining?: number;
          paid_download_credits?: number;
          pro_expires_at?: string | null;
        };
        Update: {
          email?: string | null;
          full_name?: string | null;
          role?: UserRole;
          free_downloads_remaining?: number;
          paid_download_credits?: number;
          pro_expires_at?: string | null;
        };
        Relationships: [];
      };
      resumes: {
        Row: ResumeRow;
        Insert: {
          id?: string;
          user_id: string;
          title?: string;
          template?: ResumeTemplateId;
          content?: ResumeContent;
          style?: ResumeStyle;
        };
        Update: {
          title?: string;
          template?: ResumeTemplateId;
          content?: ResumeContent;
          style?: ResumeStyle;
        };
        Relationships: [];
      };
      payments: {
        Row: PaymentRow;
        Insert: {
          id?: string;
          user_id: string;
          plan: PaymentPlan;
          amount_jod: number;
          provider?: PaymentProviderId;
          status?: PaymentStatus;
          cliq_reference?: string | null;
          sender_name?: string | null;
          receipt_path?: string | null;
          admin_notes?: string | null;
        };
        Update: {
          status?: PaymentStatus;
          admin_notes?: string | null;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
        };
        Relationships: [];
      };
      ai_usage_logs: {
        Row: AiUsageLogRow;
        Insert: {
          id?: string;
          user_id: string;
          action_type: AiActionType;
          language: AppLocale;
        };
        Update: {
          [_ in never]: never;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_admin: {
        Args: { check_user_id?: string };
        Returns: boolean;
      };
      review_payment: {
        Args: {
          p_payment_id: string;
          p_decision: string;
          p_admin_notes?: string | null;
        };
        Returns: PaymentRow;
      };
      consume_download_credit: {
        Args: { p_user_id?: string };
        Returns: string;
      };
    };
  };
};
