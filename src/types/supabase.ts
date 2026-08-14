/**
 * Generated Supabase database types.
 *
 * Regenerate with the Supabase MCP `generate_typescript_types` tool (or
 * `supabase gen types typescript --project-id <id>`) whenever the schema
 * changes, then paste the output back into this file.
 */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      affiliate_clicks: {
        Row: {
          affiliate_id: string
          affiliate_link_id: string
          created_at: string
          guide_id: string
          id: string
        }
        Insert: {
          affiliate_id: string
          affiliate_link_id: string
          created_at?: string
          guide_id: string
          id?: string
        }
        Update: {
          affiliate_id?: string
          affiliate_link_id?: string
          created_at?: string
          guide_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_clicks_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_clicks_affiliate_link_id_fkey"
            columns: ["affiliate_link_id"]
            isOneToOne: false
            referencedRelation: "affiliate_links"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_clicks_guide_id_fkey"
            columns: ["guide_id"]
            isOneToOne: false
            referencedRelation: "guides"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_links: {
        Row: {
          active: boolean
          affiliate_id: string
          code: string
          created_at: string
          guide_id: string
          id: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          affiliate_id: string
          code: string
          created_at?: string
          guide_id: string
          id?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          affiliate_id?: string
          code?: string
          created_at?: string
          guide_id?: string
          id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_links_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_links_guide_id_fkey"
            columns: ["guide_id"]
            isOneToOne: false
            referencedRelation: "guides"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_audit_log: {
        Row: {
          action: string
          admin_id: string
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: Json
        }
        Insert: {
          action: string
          admin_id: string
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: Json
        }
        Update: {
          action?: string
          admin_id?: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: Json
        }
        Relationships: [
          {
            foreignKeyName: "admin_audit_log_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliates: {
        Row: {
          affiliate_id: string | null
          commission_rate: number | null
          created_at: string | null
          guide_id: string | null
          id: string
        }
        Insert: {
          affiliate_id?: string | null
          commission_rate?: number | null
          created_at?: string | null
          guide_id?: string | null
          id?: string
        }
        Update: {
          affiliate_id?: string | null
          commission_rate?: number | null
          created_at?: string | null
          guide_id?: string | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliates_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliates_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "public_creator_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliates_guide_id_fkey"
            columns: ["guide_id"]
            isOneToOne: false
            referencedRelation: "guides"
            referencedColumns: ["id"]
          },
        ]
      }
      creator_payouts: {
        Row: {
          amount_cents: number
          created_at: string
          creator_id: string
          currency: string
          id: string
          paid_at: string | null
          status: Database["public"]["Enums"]["payout_status"]
          stripe_payout_id: string | null
          stripe_transfer_id: string | null
        }
        Insert: {
          amount_cents: number
          created_at?: string
          creator_id: string
          currency: string
          id?: string
          paid_at?: string | null
          status?: Database["public"]["Enums"]["payout_status"]
          stripe_payout_id?: string | null
          stripe_transfer_id?: string | null
        }
        Update: {
          amount_cents?: number
          created_at?: string
          creator_id?: string
          currency?: string
          id?: string
          paid_at?: string | null
          status?: Database["public"]["Enums"]["payout_status"]
          stripe_payout_id?: string | null
          stripe_transfer_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "creator_payouts_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creator_payouts_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "public_creator_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_ledger: {
        Row: {
          affiliate_code: string | null
          affiliate_commission_bps: number
          affiliate_commission_cents: number
          affiliate_id: string | null
          affiliate_link_id: string | null
          available_at: string | null
          created_at: string
          creator_amount_cents: number
          creator_id: string
          currency: string
          entry_type: Database["public"]["Enums"]["ledger_entry_type"]
          gross_amount_cents: number
          guide_id: string
          id: string
          order_id: string
          order_item_id: string
          platform_fee_cents: number
          reverses_ledger_id: string | null
          status: Database["public"]["Enums"]["ledger_entry_status"]
        }
        Insert: {
          affiliate_code?: string | null
          affiliate_commission_bps?: number
          affiliate_commission_cents?: number
          affiliate_id?: string | null
          affiliate_link_id?: string | null
          available_at?: string | null
          created_at?: string
          creator_amount_cents: number
          creator_id: string
          currency: string
          entry_type?: Database["public"]["Enums"]["ledger_entry_type"]
          gross_amount_cents: number
          guide_id: string
          id?: string
          order_id: string
          order_item_id: string
          platform_fee_cents: number
          reverses_ledger_id?: string | null
          status?: Database["public"]["Enums"]["ledger_entry_status"]
        }
        Update: {
          affiliate_code?: string | null
          affiliate_commission_bps?: number
          affiliate_commission_cents?: number
          affiliate_id?: string | null
          affiliate_link_id?: string | null
          available_at?: string | null
          created_at?: string
          creator_amount_cents?: number
          creator_id?: string
          currency?: string
          entry_type?: Database["public"]["Enums"]["ledger_entry_type"]
          gross_amount_cents?: number
          guide_id?: string
          id?: string
          order_id?: string
          order_item_id?: string
          platform_fee_cents?: number
          reverses_ledger_id?: string | null
          status?: Database["public"]["Enums"]["ledger_entry_status"]
        }
        Relationships: [
          {
            foreignKeyName: "financial_ledger_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_ledger_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "public_creator_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_ledger_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_ledger_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "public_creator_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_ledger_guide_id_fkey"
            columns: ["guide_id"]
            isOneToOne: false
            referencedRelation: "guides"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_ledger_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_ledger_order_item_id_fkey"
            columns: ["order_item_id"]
            isOneToOne: false
            referencedRelation: "order_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_ledger_reverses_ledger_id_fkey"
            columns: ["reverses_ledger_id"]
            isOneToOne: false
            referencedRelation: "financial_ledger"
            referencedColumns: ["id"]
          },
        ]
      }
      guides: {
        Row: {
          admin_suspended: boolean
          admin_suspended_at: string | null
          admin_suspension_reason: string | null
          affiliate_commission_bps: number | null
          affiliate_enabled: boolean
          archived_at: string | null
          category: string | null
          created_at: string | null
          creator_id: string
          currency: string
          description: string | null
          id: string
          pdf_path: string | null
          price: number | null
          published_at: string | null
          short_description: string | null
          slug: string | null
          status: Database["public"]["Enums"]["guide_status"]
          thumbnail_path: string | null
          title: string
          updated_at: string
        }
        Insert: {
          admin_suspended?: boolean
          admin_suspended_at?: string | null
          admin_suspension_reason?: string | null
          affiliate_commission_bps?: number | null
          affiliate_enabled?: boolean
          archived_at?: string | null
          category?: string | null
          created_at?: string | null
          creator_id: string
          currency?: string
          description?: string | null
          id?: string
          pdf_path?: string | null
          price?: number | null
          published_at?: string | null
          short_description?: string | null
          slug?: string | null
          status?: Database["public"]["Enums"]["guide_status"]
          thumbnail_path?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          admin_suspended?: boolean
          admin_suspended_at?: string | null
          admin_suspension_reason?: string | null
          affiliate_commission_bps?: number | null
          affiliate_enabled?: boolean
          archived_at?: string | null
          category?: string | null
          created_at?: string | null
          creator_id?: string
          currency?: string
          description?: string | null
          id?: string
          pdf_path?: string | null
          price?: number | null
          published_at?: string | null
          short_description?: string | null
          slug?: string | null
          status?: Database["public"]["Enums"]["guide_status"]
          thumbnail_path?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "guides_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guides_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "public_creator_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          affiliate_code: string | null
          affiliate_commission_bps: number
          affiliate_commission_cents: number
          affiliate_id: string | null
          affiliate_link_id: string | null
          created_at: string
          creator_id: string
          currency: string
          guide_id: string
          id: string
          order_id: string
          quantity: number
          unit_price_cents: number
        }
        Insert: {
          affiliate_code?: string | null
          affiliate_commission_bps?: number
          affiliate_commission_cents?: number
          affiliate_id?: string | null
          affiliate_link_id?: string | null
          created_at?: string
          creator_id: string
          currency: string
          guide_id: string
          id?: string
          order_id: string
          quantity?: number
          unit_price_cents: number
        }
        Update: {
          affiliate_code?: string | null
          affiliate_commission_bps?: number
          affiliate_commission_cents?: number
          affiliate_id?: string | null
          affiliate_link_id?: string | null
          created_at?: string
          creator_id?: string
          currency?: string
          guide_id?: string
          id?: string
          order_id?: string
          quantity?: number
          unit_price_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "public_creator_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_guide_id_fkey"
            columns: ["guide_id"]
            isOneToOne: false
            referencedRelation: "guides"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          affiliate_code: string | null
          affiliate_commission_cents: number
          affiliate_id: string | null
          buyer_id: string
          created_at: string
          creator_amount_cents: number
          currency: string
          id: string
          platform_fee_bps: number
          platform_fee_cents: number
          status: Database["public"]["Enums"]["order_status"]
          stripe_checkout_session_id: string | null
          stripe_payment_intent_id: string | null
          subtotal_cents: number
          total_cents: number
          updated_at: string
        }
        Insert: {
          affiliate_code?: string | null
          affiliate_commission_cents?: number
          affiliate_id?: string | null
          buyer_id: string
          created_at?: string
          creator_amount_cents: number
          currency: string
          id?: string
          platform_fee_bps?: number
          platform_fee_cents: number
          status?: Database["public"]["Enums"]["order_status"]
          stripe_checkout_session_id?: string | null
          stripe_payment_intent_id?: string | null
          subtotal_cents: number
          total_cents: number
          updated_at?: string
        }
        Update: {
          affiliate_code?: string | null
          affiliate_commission_cents?: number
          affiliate_id?: string | null
          buyer_id?: string
          created_at?: string
          creator_amount_cents?: number
          currency?: string
          id?: string
          platform_fee_bps?: number
          platform_fee_cents?: number
          status?: Database["public"]["Enums"]["order_status"]
          stripe_checkout_session_id?: string | null
          stripe_payment_intent_id?: string | null
          subtotal_cents?: number
          total_cents?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "public_creator_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "public_creator_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          affiliate_enabled: boolean | null
          created_at: string | null
          creator_enabled: boolean | null
          creator_status: string
          email: string | null
          first_name: string | null
          id: string
          last_name: string | null
          role: string | null
          stripe_connect_account_id: string | null
          stripe_connect_charges_enabled: boolean
          stripe_connect_details_submitted: boolean
          stripe_connect_payouts_enabled: boolean
          username: string | null
        }
        Insert: {
          affiliate_enabled?: boolean | null
          created_at?: string | null
          creator_enabled?: boolean | null
          creator_status?: string
          email?: string | null
          first_name?: string | null
          id: string
          last_name?: string | null
          role?: string | null
          stripe_connect_account_id?: string | null
          stripe_connect_charges_enabled?: boolean
          stripe_connect_details_submitted?: boolean
          stripe_connect_payouts_enabled?: boolean
          username?: string | null
        }
        Update: {
          affiliate_enabled?: boolean | null
          created_at?: string | null
          creator_enabled?: boolean | null
          creator_status?: string
          email?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          role?: string | null
          stripe_connect_account_id?: string | null
          stripe_connect_charges_enabled?: boolean
          stripe_connect_details_submitted?: boolean
          stripe_connect_payouts_enabled?: boolean
          username?: string | null
        }
        Relationships: []
      }
      reports: {
        Row: {
          created_at: string
          description: string | null
          guide_id: string
          id: string
          reason: string
          reporter_id: string
          resolution_note: string | null
          resolved_at: string | null
          resolved_by: string | null
          status: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          guide_id: string
          id?: string
          reason: string
          reporter_id: string
          resolution_note?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          guide_id?: string
          id?: string
          reason?: string
          reporter_id?: string
          resolution_note?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_guide_id_fkey"
            columns: ["guide_id"]
            isOneToOne: false
            referencedRelation: "guides"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      purchases: {
        Row: {
          buyer_id: string
          created_at: string
          guide_id: string
          id: string
          order_id: string
          order_item_id: string
        }
        Insert: {
          buyer_id: string
          created_at?: string
          guide_id: string
          id?: string
          order_id: string
          order_item_id: string
        }
        Update: {
          buyer_id?: string
          created_at?: string
          guide_id?: string
          id?: string
          order_id?: string
          order_item_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchases_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "public_creator_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_guide_id_fkey"
            columns: ["guide_id"]
            isOneToOne: false
            referencedRelation: "guides"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_order_item_id_fkey"
            columns: ["order_item_id"]
            isOneToOne: false
            referencedRelation: "order_items"
            referencedColumns: ["id"]
          },
        ]
      }
      sales: {
        Row: {
          amount: number | null
          buyer_id: string | null
          created_at: string | null
          creator_percentage: number | null
          guide_id: string | null
          id: string
          platform_percentage: number | null
        }
        Insert: {
          amount?: number | null
          buyer_id?: string | null
          created_at?: string | null
          creator_percentage?: number | null
          guide_id?: string | null
          id?: string
          platform_percentage?: number | null
        }
        Update: {
          amount?: number | null
          buyer_id?: string | null
          created_at?: string | null
          creator_percentage?: number | null
          guide_id?: string | null
          id?: string
          platform_percentage?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "sales_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "public_creator_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_guide_id_fkey"
            columns: ["guide_id"]
            isOneToOne: false
            referencedRelation: "guides"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_guides: {
        Row: {
          created_at: string
          guide_id: string
          id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          guide_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          guide_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_guides_guide_id_fkey"
            columns: ["guide_id"]
            isOneToOne: false
            referencedRelation: "guides"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_guides_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_guides_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_creator_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      stripe_webhook_events: {
        Row: {
          id: string
          processed_at: string
          type: string
        }
        Insert: {
          id: string
          processed_at?: string
          type: string
        }
        Update: {
          id?: string
          processed_at?: string
          type?: string
        }
        Relationships: []
      }
    }
    Views: {
      marketplace_guides: {
        Row: {
          id: string
          creator_id: string
          title: string
          slug: string | null
          short_description: string | null
          description: string | null
          category: string | null
          price: number | null
          currency: string
          status: Database["public"]["Enums"]["guide_status"]
          thumbnail_path: string | null
          published_at: string | null
          created_at: string
        }
        Insert: {
          [_ in never]: never
        }
        Update: {
          [_ in never]: never
        }
        Relationships: []
      }
      public_creator_profiles: {
        Row: {
          display_name: string | null
          id: string | null
        }
        Insert: {
          display_name?: never
          id?: string | null
        }
        Update: {
          display_name?: never
          id?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      fulfill_paid_order: {
        Args: {
          p_holding_days?: number
          p_order_id: string
          p_stripe_checkout_session_id?: string
          p_stripe_payment_intent_id?: string
        }
        Returns: Json
      }
      get_my_affiliate_earnings: { Args: never; Returns: Json }
      get_my_affiliate_link_stats: {
        Args: never
        Returns: {
          affiliate_link_id: string
          conversions: number
          earnings_cents: number
        }[]
      }
    }
    Enums: {
      guide_status: "draft" | "published" | "archived"
      ledger_entry_status: "pending" | "available" | "paid" | "reversed"
      ledger_entry_type: "sale" | "reversal"
      order_status: "pending" | "paid" | "failed" | "cancelled" | "refunded"
      payout_status: "pending" | "processing" | "paid" | "failed" | "cancelled"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      guide_status: ["draft", "published", "archived"],
      ledger_entry_status: ["pending", "available", "paid", "reversed"],
      ledger_entry_type: ["sale", "reversal"],
      order_status: ["pending", "paid", "failed", "cancelled", "refunded"],
      payout_status: ["pending", "processing", "paid", "failed", "cancelled"],
    },
  },
} as const
