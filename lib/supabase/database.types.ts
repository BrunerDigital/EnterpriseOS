export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

type AgentKeyRow = {
  id: string
  tenant_id: string
  workspace_id: string
  label: string
  secret_hash: string
  key_hint: string
  scopes: string[]
  created_by: string | null
  created_at: string
  expires_at: string
  revoked_at: string | null
  last_used_at: string | null
  minute_start: string | null
  minute_count: number
}

type ErrorGroupRow = {
  id: string
  workspace_id: string | null
  source: "server" | "browser" | "external"
  app: string
  error_code: string
  route: string
  frame: string
  release: string
  request_ref: string
  fingerprint: string
  bucket: string
  occurrences: number
  first_seen: string
  last_seen: string
}

type ProjectInquiryRow = {
  id: string
  workspace_id: string
  contact_id: string | null
  source: "brunerdigital_website" | "digital360_walkthrough"
  request_id: string
  fingerprint: string
  name: string
  email: string
  phone: string | null
  company: string | null
  service: string
  message: string | null
  website_url: string | null
  budget: string | null
  timeline: string | null
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  utm_content: string | null
  utm_term: string | null
  contact_consent: boolean | null
  received_at: string
}

export type SocialPostRow = {
  id: string
  tenant_id: string
  workspace_id: string
  created_by: string | null
  reviewed_by: string | null
  updated_by: string | null
  caption: string
  link_url: string | null
  photo_url: string | null
  photo_alt: string | null
  state: import("../social/workflow").SocialState
  page_id: string | null
  scheduled_for: string | null
  published_at: string | null
  provider_post_id: string | null
  issue: string | null
  revision: number
  created_at: string
  updated_at: string
}

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      social_posts: {
        Row: SocialPostRow
        Insert: Pick<SocialPostRow, "tenant_id" | "workspace_id" | "caption"> & Partial<SocialPostRow>
        Update: Partial<SocialPostRow>
        Relationships: []
      }
      appointments: {
        Row: {
          calendar_id: string
          created_at: string
          ends_at: string
          id: string
          starts_at: string
          status: string
          title: string
        }
        Insert: {
          calendar_id: string
          created_at?: string
          ends_at: string
          id?: string
          starts_at: string
          status?: string
          title: string
        }
        Update: {
          calendar_id?: string
          created_at?: string
          ends_at?: string
          id?: string
          starts_at?: string
          status?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_calendar_id_fkey"
            columns: ["calendar_id"]
            isOneToOne: false
            referencedRelation: "calendars"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          id: string
          metadata: Json
          target: string
          tenant_id: string
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          id?: string
          metadata?: Json
          target: string
          tenant_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          id?: string
          metadata?: Json
          target?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_logs_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_settings: {
        Row: {
          created_at: string
          custom_domain: string | null
          id: string
          logo_url: string | null
          primary_color: string
          tenant_id: string
          theme: Json
          updated_at: string
        }
        Insert: {
          created_at?: string
          custom_domain?: string | null
          id?: string
          logo_url?: string | null
          primary_color?: string
          tenant_id: string
          theme?: Json
          updated_at?: string
        }
        Update: {
          created_at?: string
          custom_domain?: string | null
          id?: string
          logo_url?: string | null
          primary_color?: string
          tenant_id?: string
          theme?: Json
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "brand_settings_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: true
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      calendars: {
        Row: {
          created_at: string
          id: string
          name: string
          timezone: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          timezone?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          timezone?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendars_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      campaigns: {
        Row: {
          ai_copy: string | null
          audience: string
          created_at: string
          id: string
          name: string
          status: string
          workspace_id: string
        }
        Insert: {
          ai_copy?: string | null
          audience: string
          created_at?: string
          id?: string
          name: string
          status?: string
          workspace_id: string
        }
        Update: {
          ai_copy?: string | null
          audience?: string
          created_at?: string
          id?: string
          name?: string
          status?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaigns_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          created_at: string
          domain: string | null
          id: string
          industry: string | null
          name: string
          updated_at: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          domain?: string | null
          id?: string
          industry?: string | null
          name: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          domain?: string | null
          id?: string
          industry?: string | null
          name?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "companies_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_tags: {
        Row: {
          contact_id: string
          tag_id: string
        }
        Insert: {
          contact_id: string
          tag_id: string
        }
        Update: {
          contact_id?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_tags_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
        ]
      }
      contacts: {
        Row: {
          ai_summary: string | null
          company_id: string | null
          created_at: string
          custom_fields: Json
          email: string | null
          first_name: string
          id: string
          last_name: string
          lead_score: number
          phone: string | null
          status: string
          updated_at: string
          workspace_id: string
        }
        Insert: {
          ai_summary?: string | null
          company_id?: string | null
          created_at?: string
          custom_fields?: Json
          email?: string | null
          first_name: string
          id?: string
          last_name: string
          lead_score?: number
          phone?: string | null
          status?: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          ai_summary?: string | null
          company_id?: string | null
          created_at?: string
          custom_fields?: Json
          email?: string | null
          first_name?: string
          id?: string
          last_name?: string
          lead_score?: number
          phone?: string | null
          status?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contacts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contacts_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      deals: {
        Row: {
          ai_next_step: string | null
          close_date: string | null
          company_id: string | null
          contact_id: string | null
          created_at: string
          id: string
          name: string
          stage_id: string
          status: Database["public"]["Enums"]["deal_status"]
          updated_at: string
          value_cents: number
        }
        Insert: {
          ai_next_step?: string | null
          close_date?: string | null
          company_id?: string | null
          contact_id?: string | null
          created_at?: string
          id?: string
          name: string
          stage_id: string
          status?: Database["public"]["Enums"]["deal_status"]
          updated_at?: string
          value_cents?: number
        }
        Update: {
          ai_next_step?: string | null
          close_date?: string | null
          company_id?: string | null
          contact_id?: string | null
          created_at?: string
          id?: string
          name?: string
          stage_id?: string
          status?: Database["public"]["Enums"]["deal_status"]
          updated_at?: string
          value_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "deals_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "stages"
            referencedColumns: ["id"]
          },
        ]
      }
      funnel_pages: {
        Row: {
          ai_copy_brief: string | null
          content: Json
          created_at: string
          id: string
          slug: string
          title: string
          workspace_id: string
        }
        Insert: {
          ai_copy_brief?: string | null
          content?: Json
          created_at?: string
          id?: string
          slug: string
          title: string
          workspace_id: string
        }
        Update: {
          ai_copy_brief?: string | null
          content?: Json
          created_at?: string
          id?: string
          slug?: string
          title?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "funnel_pages_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      integrations: {
        Row: {
          config: Json
          created_at: string
          id: string
          provider: Database["public"]["Enums"]["integration_provider"]
          status: string
          tenant_id: string
          updated_at: string
        }
        Insert: {
          config?: Json
          created_at?: string
          id?: string
          provider: Database["public"]["Enums"]["integration_provider"]
          status?: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          config?: Json
          created_at?: string
          id?: string
          provider?: Database["public"]["Enums"]["integration_provider"]
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "integrations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          created_at: string
          id: string
          number: string
          status: string
          total_cents: number
          workspace_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          number: string
          status: string
          total_cents?: number
          workspace_id: string
        }
        Update: {
          created_at?: string
          id?: string
          number?: string
          status?: string
          total_cents?: number
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_forms: {
        Row: {
          created_at: string
          id: string
          name: string
          schema: Json
          workspace_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          schema?: Json
          workspace_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          schema?: Json
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_forms_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      message_threads: {
        Row: {
          created_at: string
          id: string
          subject: string | null
          workspace_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          subject?: string | null
          workspace_id: string
        }
        Update: {
          created_at?: string
          id?: string
          subject?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_threads_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          ai_suggestion: string | null
          body: string
          channel: Database["public"]["Enums"]["message_channel"]
          contact_id: string | null
          created_at: string
          direction: string
          id: string
          thread_id: string
        }
        Insert: {
          ai_suggestion?: string | null
          body: string
          channel: Database["public"]["Enums"]["message_channel"]
          contact_id?: string | null
          created_at?: string
          direction: string
          id?: string
          thread_id: string
        }
        Update: {
          ai_suggestion?: string | null
          body?: string
          channel?: Database["public"]["Enums"]["message_channel"]
          contact_id?: string | null
          created_at?: string
          direction?: string
          id?: string
          thread_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "message_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      notes: {
        Row: {
          author_id: string | null
          body: string
          contact_id: string
          created_at: string
          id: string
        }
        Insert: {
          author_id?: string | null
          body: string
          contact_id: string
          created_at?: string
          id?: string
        }
        Update: {
          author_id?: string | null
          body?: string
          contact_id?: string
          created_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notes_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notes_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      pipelines: {
        Row: {
          created_at: string
          id: string
          name: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pipelines_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_items: {
        Row: {
          created_at: string
          id: string
          title: string
          type: string
          visibility: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          title: string
          type: string
          visibility?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          id?: string
          title?: string
          type?: string
          visibility?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portal_items_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          created_at: string
          id: string
          name: string
          price_cents: number
          recurring: boolean
          workspace_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          price_cents?: number
          recurring?: boolean
          workspace_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          price_cents?: number
          recurring?: boolean
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          tenant_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          email: string
          full_name: string
          id: string
          role?: Database["public"]["Enums"]["app_role"]
          tenant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      d360_agent_keys: {
        Row: AgentKeyRow
        Insert: Partial<AgentKeyRow> & Pick<AgentKeyRow, "tenant_id" | "workspace_id" | "label" | "secret_hash" | "key_hint" | "scopes" | "expires_at">
        Update: Partial<AgentKeyRow>
        Relationships: []
      }
      d360_agent_activity: {
        Row: { id: string; key_id: string; operation: string; authorized: boolean; recorded_at: string }
        Insert: { key_id: string; operation: string; authorized: boolean }
        Update: never
        Relationships: []
      }
      d360_error_groups: {
        Row: ErrorGroupRow
        Insert: never
        Update: never
        Relationships: []
      }
      project_inquiries: {
        Row: ProjectInquiryRow
        Insert: Partial<ProjectInquiryRow> & Pick<ProjectInquiryRow, "workspace_id" | "source" | "request_id" | "fingerprint" | "name" | "email" | "service">
        Update: Partial<ProjectInquiryRow>
        Relationships: [
          { foreignKeyName: "project_inquiries_workspace_id_fkey"; columns: ["workspace_id"]; isOneToOne: false; referencedRelation: "workspaces"; referencedColumns: ["id"] },
          { foreignKeyName: "project_inquiries_contact_id_fkey"; columns: ["contact_id"]; isOneToOne: false; referencedRelation: "contacts"; referencedColumns: ["id"] }
        ]
      }
      reports: {
        Row: {
          ai_insight: string | null
          config: Json
          created_at: string
          id: string
          name: string
          workspace_id: string
        }
        Insert: {
          ai_insight?: string | null
          config?: Json
          created_at?: string
          id?: string
          name: string
          workspace_id: string
        }
        Update: {
          ai_insight?: string | null
          config?: Json
          created_at?: string
          id?: string
          name?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          ai_response: string | null
          body: string
          created_at: string
          id: string
          rating: number
          source: string
          workspace_id: string
        }
        Insert: {
          ai_response?: string | null
          body: string
          created_at?: string
          id?: string
          rating: number
          source: string
          workspace_id: string
        }
        Update: {
          ai_response?: string | null
          body?: string
          created_at?: string
          id?: string
          rating?: number
          source?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      stages: {
        Row: {
          id: string
          name: string
          pipeline_id: string
          sort_order: number
        }
        Insert: {
          id?: string
          name: string
          pipeline_id: string
          sort_order: number
        }
        Update: {
          id?: string
          name?: string
          pipeline_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "stages_pipeline_id_fkey"
            columns: ["pipeline_id"]
            isOneToOne: false
            referencedRelation: "pipelines"
            referencedColumns: ["id"]
          },
        ]
      }
      tags: {
        Row: {
          id: string
          name: string
          tenant_id: string
        }
        Insert: {
          id?: string
          name: string
          tenant_id: string
        }
        Update: {
          id?: string
          name?: string
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tags_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          ai_reason: string | null
          contact_id: string | null
          created_at: string
          done_at: string | null
          due_at: string | null
          id: string
          owner_id: string | null
          priority: number
          title: string
        }
        Insert: {
          ai_reason?: string | null
          contact_id?: string | null
          created_at?: string
          done_at?: string | null
          due_at?: string | null
          id?: string
          owner_id?: string | null
          priority?: number
          title: string
        }
        Update: {
          ai_reason?: string | null
          contact_id?: string | null
          created_at?: string
          done_at?: string | null
          due_at?: string | null
          id?: string
          owner_id?: string | null
          priority?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tenants: {
        Row: {
          created_at: string
          id: string
          name: string
          plan: string
          slug: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          plan?: string
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          plan?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      workflows: {
        Row: {
          ai_recommendation: string | null
          created_at: string
          definition: Json
          id: string
          name: string
          trigger_key: string
          workspace_id: string
        }
        Insert: {
          ai_recommendation?: string | null
          created_at?: string
          definition?: Json
          id?: string
          name: string
          trigger_key: string
          workspace_id: string
        }
        Update: {
          ai_recommendation?: string | null
          created_at?: string
          definition?: Json
          id?: string
          name?: string
          trigger_key?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workflows_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspaces: {
        Row: {
          agency_admin_only: boolean
          created_at: string
          id: string
          name: string
          tenant_id: string
          type: string
          updated_at: string
        }
        Insert: {
          agency_admin_only?: boolean
          created_at?: string
          id?: string
          name: string
          tenant_id: string
          type?: string
          updated_at?: string
        }
        Update: {
          agency_admin_only?: boolean
          created_at?: string
          id?: string
          name?: string
          tenant_id?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspaces_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_social_posts: { Args: { batch_size: number }; Returns: SocialPostRow[] }
      can_access_workspace: {
        Args: { target_workspace_id: string }
        Returns: boolean
      }
      capture_brunerdigital_inquiry: {
        Args: { p_workspace_id: string; p_request_id: string; p_source: string; p_brief: Json }
        Returns: { request_id: string; replayed: boolean; tenant_id: string }[]
      }
      current_profile_tenant_id: { Args: never; Returns: string }
      d360_authorize_agent: {
        Args: { p_hash: string; p_scope: string | null; p_operation: string }
        Returns: Json
      }
      d360_create_agent_task: {
        Args: { p_key_id: string; p_request_id: string; p_input_hash: string; p_contact_id: string; p_title: string; p_priority: number; p_due_at: string | null }
        Returns: Json
      }
      d360_record_error: {
        Args: { p_workspace_id: string | null; p_source: string; p_app: string; p_error_code: string; p_route: string; p_frame: string; p_release: string; p_request_ref: string; p_fingerprint: string }
        Returns: string | null
      }
      is_tenant_member: { Args: { target_tenant_id: string }; Returns: boolean }
    }
    Enums: {
      app_role:
        | "agency_owner"
        | "agency_admin"
        | "workspace_admin"
        | "sales_manager"
        | "sales_rep"
        | "client_admin"
        | "client_viewer"
        | "billing_viewer"
      deal_status: "open" | "won" | "lost"
      integration_provider:
        | "stripe"
        | "twilio"
        | "sendgrid"
        | "mailgun"
        | "google_calendar"
        | "meta"
        | "google_business_profile"
        | "openai"
        | "supabase"
        | "google_analytics"
        | "google_ads"
        | "linkedin"
        | "custom_webhook"
        | "slack"
        | "make"
        | "zapier"
        | "calendly"
        | "cloudflare"
        | "vercel"
        | "facebook_pages"
        | "supabase_monitor"
        | "github"
        | "sentry"
        | "uptimerobot"
      message_channel: "email" | "sms" | "social" | "chat"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      app_role: [
        "agency_owner",
        "agency_admin",
        "workspace_admin",
        "sales_manager",
        "sales_rep",
        "client_admin",
        "client_viewer",
        "billing_viewer",
      ],
      deal_status: ["open", "won", "lost"],
      integration_provider: [
        "stripe",
        "twilio",
        "sendgrid",
        "mailgun",
        "google_calendar",
        "meta",
        "google_business_profile",
        "openai",
        "supabase",
        "google_analytics",
        "google_ads",
        "linkedin",
        "custom_webhook",
        "slack",
        "make",
        "zapier",
        "calendly",
        "cloudflare",
        "vercel",
        "facebook_pages",
        "supabase_monitor",
        "github",
        "sentry",
        "uptimerobot",
      ],
      message_channel: ["email", "sms", "social", "chat"],
    },
  },
} as const

