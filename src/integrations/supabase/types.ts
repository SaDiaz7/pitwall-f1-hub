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
    PostgrestVersion: "14.18"
  }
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
      activity_reactions: {
        Row: {
          activity_key: string
          created_at: string
          emoji: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_key: string
          created_at?: string
          emoji: string
          user_id: string
        }
        Update: {
          activity_key?: string
          created_at?: string
          emoji?: string
          user_id?: string
        }
        Relationships: []
      }
      admins: {
        Row: {
          user_id: string
        }
        ComputedFields: never
        Insert: {
          user_id: string
        }
        Update: {
          user_id?: string
        }
        Relationships: []
      }
      album_cards: {
        Row: {
          active: boolean
          created_at: string
          id: string
          image: string | null
          kind: string
          name: string
          rarity: string
          ref_id: string
          season: number | null
          stats: NonNullable<Json>
          subtitle: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id: string
          image?: string | null
          kind: string
          name: string
          rarity: string
          ref_id: string
          season?: number | null
          stats?: NonNullable<Json>
          subtitle?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          image?: string | null
          kind?: string
          name?: string
          rarity?: string
          ref_id?: string
          season?: number | null
          stats?: NonNullable<Json>
          subtitle?: string | null
        }
        Relationships: []
      }
      album_collection_claims: {
        Row: {
          cards: NonNullable<Json>
          claimed_at: string
          collection_id: string
          outcome: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cards: NonNullable<Json>
          claimed_at?: string
          collection_id: string
          outcome: string
          user_id: string
        }
        Update: {
          cards?: NonNullable<Json>
          claimed_at?: string
          collection_id?: string
          outcome?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "album_collection_claims_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "album_collections"
            referencedColumns: ["id"]
          },
        ]
      }
      album_collections: {
        Row: {
          active: boolean
          card_ids: string[]
          created_at: string
          description: string | null
          id: string
          name: string
          position: number
          reward_outcome: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          card_ids: string[]
          created_at?: string
          description?: string | null
          id?: string
          name: string
          position?: number
          reward_outcome?: string
        }
        Update: {
          active?: boolean
          card_ids?: string[]
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          position?: number
          reward_outcome?: string
        }
        Relationships: []
      }
      album_editions: {
        Row: {
          edition: string
          ends_on: string
          label: string
          starts_on: string
          streak_from: string | null
        }
        ComputedFields: never
        Insert: {
          edition: string
          ends_on: string
          label: string
          starts_on: string
          streak_from?: string | null
        }
        Update: {
          edition?: string
          ends_on?: string
          label?: string
          starts_on?: string
          streak_from?: string | null
        }
        Relationships: []
      }
      album_event_streak_claims: {
        Row: {
          cards: NonNullable<Json>
          claim_n: number
          created_at: string
          edition: string
          streak_end: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cards: NonNullable<Json>
          claim_n: number
          created_at?: string
          edition: string
          streak_end: string
          user_id: string
        }
        Update: {
          cards?: NonNullable<Json>
          claim_n?: number
          created_at?: string
          edition?: string
          streak_end?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "album_event_streak_claims_edition_fkey"
            columns: ["edition"]
            isOneToOne: false
            referencedRelation: "album_editions"
            referencedColumns: ["edition"]
          },
        ]
      }
      album_pack_claims: {
        Row: {
          cards: NonNullable<Json>
          claim_date: string
          created_at: string
          outcome: string
          source: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cards: NonNullable<Json>
          claim_date: string
          created_at?: string
          outcome: string
          source?: string
          user_id: string
        }
        Update: {
          cards?: NonNullable<Json>
          claim_date?: string
          created_at?: string
          outcome?: string
          source?: string
          user_id?: string
        }
        Relationships: []
      }
      album_pack_rules: {
        Row: {
          cards: number
          event_chance: number
          guaranteed_mythic: boolean
          guaranteed_rare: boolean
          outcome: string
          w_common: number
          w_epic: number
          w_legendary: number
          w_mythic: number
          w_rare: number
        }
        ComputedFields: never
        Insert: {
          cards: number
          event_chance?: number
          guaranteed_mythic?: boolean
          guaranteed_rare?: boolean
          outcome: string
          w_common?: number
          w_epic?: number
          w_legendary?: number
          w_mythic?: number
          w_rare?: number
        }
        Update: {
          cards?: number
          event_chance?: number
          guaranteed_mythic?: boolean
          guaranteed_rare?: boolean
          outcome?: string
          w_common?: number
          w_epic?: number
          w_legendary?: number
          w_mythic?: number
          w_rare?: number
        }
        Relationships: []
      }
      album_recycle_rules: {
        Row: {
          from_rarity: string
          to_rarity: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          from_rarity: string
          to_rarity: string
          weight: number
        }
        Update: {
          from_rarity?: string
          to_rarity?: string
          weight?: number
        }
        Relationships: []
      }
      album_settings: {
        Row: {
          foil_chance: number
          id: boolean
          recycle_cost: number
          streak_bonus_days: number
        }
        ComputedFields: never
        Insert: {
          foil_chance?: number
          id?: boolean
          recycle_cost?: number
          streak_bonus_days?: number
        }
        Update: {
          foil_chance?: number
          id?: boolean
          recycle_cost?: number
          streak_bonus_days?: number
        }
        Relationships: []
      }
      album_trades: {
        Row: {
          created_at: string
          expires_at: string
          from_user: string
          get_card: string
          get_foil: boolean
          give_card: string
          give_foil: boolean
          id: string
          resolved_at: string | null
          status: string
          to_user: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string
          from_user: string
          get_card: string
          get_foil: boolean
          give_card: string
          give_foil: boolean
          id?: string
          resolved_at?: string | null
          status?: string
          to_user: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          from_user?: string
          get_card?: string
          get_foil?: boolean
          give_card?: string
          give_foil?: boolean
          id?: string
          resolved_at?: string | null
          status?: string
          to_user?: string
        }
        Relationships: [
          {
            foreignKeyName: "album_trades_get_card_fkey"
            columns: ["get_card"]
            isOneToOne: false
            referencedRelation: "album_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "album_trades_give_card_fkey"
            columns: ["give_card"]
            isOneToOne: false
            referencedRelation: "album_cards"
            referencedColumns: ["id"]
          },
        ]
      }
      album_user_cards: {
        Row: {
          card_id: string
          first_obtained_at: string
          foil: boolean
          quantity: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          card_id: string
          first_obtained_at?: string
          foil?: boolean
          quantity?: number
          user_id: string
        }
        Update: {
          card_id?: string
          first_obtained_at?: string
          foil?: boolean
          quantity?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "album_user_cards_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "album_cards"
            referencedColumns: ["id"]
          },
        ]
      }
      arcade_daily: {
        Row: {
          answer_id: string | null
          difficulty: string
          game: string
          payload: Json | null
          play_date: string
        }
        ComputedFields: never
        Insert: {
          answer_id?: string | null
          difficulty: string
          game: string
          payload?: Json | null
          play_date: string
        }
        Update: {
          answer_id?: string | null
          difficulty?: string
          game?: string
          payload?: Json | null
          play_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "arcade_daily_answer_id_fkey"
            columns: ["answer_id"]
            isOneToOne: false
            referencedRelation: "career_drivers"
            referencedColumns: ["id"]
          },
        ]
      }
      arcade_plays: {
        Row: {
          difficulty: string
          finished: boolean
          finished_at: string | null
          game: string
          guesses: string[]
          play_date: string
          points: number | null
          solved: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          difficulty: string
          finished?: boolean
          finished_at?: string | null
          game: string
          guesses?: string[]
          play_date: string
          points?: number | null
          solved?: boolean
          user_id: string
        }
        Update: {
          difficulty?: string
          finished?: boolean
          finished_at?: string | null
          game?: string
          guesses?: string[]
          play_date?: string
          points?: number | null
          solved?: boolean
          user_id?: string
        }
        Relationships: []
      }
      bingo_cells: {
        Row: {
          marked: boolean
          marked_at: string | null
          position: number
          season: number
          text: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          marked?: boolean
          marked_at?: string | null
          position: number
          season: number
          text: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          marked?: boolean
          marked_at?: string | null
          position?: number
          season?: number
          text?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      bingo_styles: {
        Row: {
          season: number
          style: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          season: number
          style: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          season?: number
          style?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      career_drivers: {
        Row: {
          birth_year: number | null
          family_name: string
          id: string
          name: string
          nationality: string | null
          titles: number
          wiki_url: string | null
          wins: number
        }
        ComputedFields: never
        Insert: {
          birth_year?: number | null
          family_name: string
          id: string
          name: string
          nationality?: string | null
          titles?: number
          wiki_url?: string | null
          wins?: number
        }
        Update: {
          birth_year?: number | null
          family_name?: string
          id?: string
          name?: string
          nationality?: string | null
          titles?: number
          wiki_url?: string | null
          wins?: number
        }
        Relationships: []
      }
      career_stints: {
        Row: {
          driver_id: string
          rounds: number[]
          season: number
          team_id: string
          team_name: string
        }
        ComputedFields: never
        Insert: {
          driver_id: string
          rounds: number[]
          season: number
          team_id: string
          team_name: string
        }
        Update: {
          driver_id?: string
          rounds?: number[]
          season?: number
          team_id?: string
          team_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "career_stints_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "career_drivers"
            referencedColumns: ["id"]
          },
        ]
      }
      circuit_facts: {
        Row: {
          circuit_id: string
          created_at: string
          created_by: string | null
          fact: string
          id: string
          source: string | null
        }
        ComputedFields: never
        Insert: {
          circuit_id: string
          created_at?: string
          created_by?: string | null
          fact: string
          id?: string
          source?: string | null
        }
        Update: {
          circuit_id?: string
          created_at?: string
          created_by?: string | null
          fact?: string
          id?: string
          source?: string | null
        }
        Relationships: []
      }
      dg_daily: {
        Row: {
          created_at: string
          item_id: string
          play_date: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          item_id: string
          play_date: string
        }
        Update: {
          created_at?: string
          item_id?: string
          play_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "dg_daily_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "hl_items"
            referencedColumns: ["id"]
          },
        ]
      }
      dg_plays: {
        Row: {
          created_at: string
          finished: boolean
          finished_at: string | null
          guesses: string[]
          play_date: string
          solved: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          finished?: boolean
          finished_at?: string | null
          guesses?: string[]
          play_date: string
          solved?: boolean
          user_id: string
        }
        Update: {
          created_at?: string
          finished?: boolean
          finished_at?: string | null
          guesses?: string[]
          play_date?: string
          solved?: boolean
          user_id?: string
        }
        Relationships: []
      }
      dotd_votes: {
        Row: {
          created_at: string
          driver_id: string
          round: number
          season: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          driver_id: string
          round: number
          season: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          driver_id?: string
          round?: number
          season?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      favorite_constructors: {
        Row: {
          constructor_id: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          constructor_id: string
          created_at?: string
          user_id?: string
        }
        Update: {
          constructor_id?: string
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      favorite_drivers: {
        Row: {
          created_at: string
          driver_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          driver_id: string
          user_id?: string
        }
        Update: {
          created_at?: string
          driver_id?: string
          user_id?: string
        }
        Relationships: []
      }
      friendships: {
        Row: {
          addressee_id: string
          created_at: string
          requester_id: string
          responded_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          addressee_id: string
          created_at?: string
          requester_id: string
          responded_at?: string | null
          status?: string
        }
        Update: {
          addressee_id?: string
          created_at?: string
          requester_id?: string
          responded_at?: string | null
          status?: string
        }
        Relationships: []
      }
      game_challenges: {
        Row: {
          created_at: string
          from_user: string
          game: string
          id: string
          play_date: string
          responded_at: string | null
          status: string
          to_user: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          from_user: string
          game: string
          id?: string
          play_date: string
          responded_at?: string | null
          status?: string
          to_user: string
        }
        Update: {
          created_at?: string
          from_user?: string
          game?: string
          id?: string
          play_date?: string
          responded_at?: string | null
          status?: string
          to_user?: string
        }
        Relationships: []
      }
      game_circuits: {
        Row: {
          active: boolean
          altitude_m: number
          city: string
          country: string
          country_code: string
          first_gp: number
          id: string
          length_m: number
          name: string
          opened: number
          path: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          altitude_m: number
          city: string
          country: string
          country_code: string
          first_gp: number
          id: string
          length_m: number
          name: string
          opened: number
          path?: string | null
        }
        Update: {
          active?: boolean
          altitude_m?: number
          city?: string
          country?: string
          country_code?: string
          first_gp?: number
          id?: string
          length_m?: number
          name?: string
          opened?: number
          path?: string | null
        }
        Relationships: []
      }
      game_daily: {
        Row: {
          circuit_id: string
          play_date: string
        }
        ComputedFields: never
        Insert: {
          circuit_id: string
          play_date: string
        }
        Update: {
          circuit_id?: string
          play_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_daily_circuit_id_fkey"
            columns: ["circuit_id"]
            isOneToOne: false
            referencedRelation: "game_circuits"
            referencedColumns: ["id"]
          },
        ]
      }
      game_plays: {
        Row: {
          finished: boolean
          finished_at: string | null
          guesses: string[]
          play_date: string
          solved: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          finished?: boolean
          finished_at?: string | null
          guesses?: string[]
          play_date: string
          solved?: boolean
          user_id: string
        }
        Update: {
          finished?: boolean
          finished_at?: string | null
          guesses?: string[]
          play_date?: string
          solved?: boolean
          user_id?: string
        }
        Relationships: []
      }
      game_schedule: {
        Row: {
          game: string
          weekday: number
        }
        ComputedFields: never
        Insert: {
          game: string
          weekday: number
        }
        Update: {
          game?: string
          weekday?: number
        }
        Relationships: []
      }
      gp_post_reactions: {
        Row: {
          created_at: string
          emoji: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          emoji: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          emoji?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gp_post_reactions_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "gp_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      gp_posts: {
        Row: {
          body: string
          created_at: string
          id: string
          round: number
          season: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          round: number
          season: number
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          round?: number
          season?: number
          user_id?: string
        }
        Relationships: []
      }
      hl_daily: {
        Row: {
          item_ids: string[]
          play_date: string
          stats: string[]
        }
        ComputedFields: never
        Insert: {
          item_ids: string[]
          play_date: string
          stats: string[]
        }
        Update: {
          item_ids?: string[]
          play_date?: string
          stats?: string[]
        }
        Relationships: []
      }
      hl_items: {
        Row: {
          active: boolean
          birth_year: number | null
          debut: number | null
          id: string
          is_current: boolean
          name: string
          nationality: string | null
          podiums: number
          poles: number
          titles: number
          updated_at: string
          wins: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          birth_year?: number | null
          debut?: number | null
          id: string
          is_current?: boolean
          name: string
          nationality?: string | null
          podiums?: number
          poles?: number
          titles?: number
          updated_at?: string
          wins?: number
        }
        Update: {
          active?: boolean
          birth_year?: number | null
          debut?: number | null
          id?: string
          is_current?: boolean
          name?: string
          nationality?: string | null
          podiums?: number
          poles?: number
          titles?: number
          updated_at?: string
          wins?: number
        }
        Relationships: []
      }
      hl_plays: {
        Row: {
          finished: boolean
          finished_at: string | null
          picks: string[]
          play_date: string
          results: boolean[]
          score: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          finished?: boolean
          finished_at?: string | null
          picks?: string[]
          play_date: string
          results?: boolean[]
          score?: number
          user_id: string
        }
        Update: {
          finished?: boolean
          finished_at?: string | null
          picks?: string[]
          play_date?: string
          results?: boolean[]
          score?: number
          user_id?: string
        }
        Relationships: []
      }
      league_members: {
        Row: {
          joined_at: string
          league_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          joined_at?: string
          league_id: string
          user_id: string
        }
        Update: {
          joined_at?: string
          league_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "league_members_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
        ]
      }
      league_post_reactions: {
        Row: {
          created_at: string
          emoji: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          emoji: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          emoji?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "league_post_reactions_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "league_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      league_posts: {
        Row: {
          body: string
          created_at: string
          id: string
          league_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          league_id: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          league_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "league_posts_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
        ]
      }
      leagues: {
        Row: {
          created_at: string
          id: string
          invite_code: string
          name: string
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          invite_code?: string
          name: string
          owner_id: string
        }
        Update: {
          created_at?: string
          id?: string
          invite_code?: string
          name?: string
          owner_id?: string
        }
        Relationships: []
      }
      news_dismissals: {
        Row: {
          updated_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          updated_at?: string
          user_id?: string
          version: number
        }
        Update: {
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: []
      }
      notification_outbox: {
        Row: {
          attempts: number
          created_at: string
          dedupe_key: string
          delivery: string | null
          id: number
          payload: NonNullable<Json>
          sent_at: string | null
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          dedupe_key: string
          delivery?: string | null
          id?: never
          payload?: NonNullable<Json>
          sent_at?: string | null
          type: string
          user_id: string
        }
        Update: {
          attempts?: number
          created_at?: string
          dedupe_key?: string
          delivery?: string | null
          id?: never
          payload?: NonNullable<Json>
          sent_at?: string | null
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          daily_game: boolean
          dotd_open: boolean
          driver_result: boolean
          free_pack: boolean
          friend_request: boolean
          game_challenge: boolean
          gp_wall_message: boolean
          gp_wall_open: boolean
          new_wallpaper: boolean
          points_scored: boolean
          prediction_reminder: boolean
          trade_offer: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          daily_game?: boolean
          dotd_open?: boolean
          driver_result?: boolean
          free_pack?: boolean
          friend_request?: boolean
          game_challenge?: boolean
          gp_wall_message?: boolean
          gp_wall_open?: boolean
          new_wallpaper?: boolean
          points_scored?: boolean
          prediction_reminder?: boolean
          trade_offer?: boolean
          updated_at?: string
          user_id?: string
        }
        Update: {
          daily_game?: boolean
          dotd_open?: boolean
          driver_result?: boolean
          free_pack?: boolean
          friend_request?: boolean
          game_challenge?: boolean
          gp_wall_message?: boolean
          gp_wall_open?: boolean
          new_wallpaper?: boolean
          points_scored?: boolean
          prediction_reminder?: boolean
          trade_offer?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      predictions: {
        Row: {
          bonus: NonNullable<Json>
          created_at: string
          picks: string[]
          points: number | null
          round: number
          season: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bonus?: NonNullable<Json>
          created_at?: string
          picks: string[]
          points?: number | null
          round: number
          season: number
          updated_at?: string
          user_id?: string
        }
        Update: {
          bonus?: NonNullable<Json>
          created_at?: string
          picks?: string[]
          points?: number | null
          round?: number
          season?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "predictions_season_round_fkey"
            columns: ["season", "round"]
            isOneToOne: false
            referencedRelation: "race_events"
            referencedColumns: ["season", "round"]
          },
        ]
      }
      profile_showcase: {
        Row: {
          card_id: string
          position: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          card_id: string
          position: number
          user_id: string
        }
        Update: {
          card_id?: string
          position?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_showcase_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "album_cards"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          country: string | null
          display_name: string | null
          header_pos_x: number
          header_pos_y: number
          header_url: string | null
          header_zoom: number
          id: string
          is_public: boolean
          show_favorites: boolean
          updated_at: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          country?: string | null
          display_name?: string | null
          header_pos_x?: number
          header_pos_y?: number
          header_url?: string | null
          header_zoom?: number
          id: string
          is_public?: boolean
          show_favorites?: boolean
          updated_at?: string
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          country?: string | null
          display_name?: string | null
          header_pos_x?: number
          header_pos_y?: number
          header_url?: string | null
          header_zoom?: number
          id?: string
          is_public?: boolean
          show_favorites?: boolean
          updated_at?: string
          username?: string | null
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth_key: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth_key: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth_key?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      race_events: {
        Row: {
          bonus_results: Json | null
          driver_results_queued_at: string | null
          name: string
          qualifying_at: string | null
          race_at: string
          results: string[] | null
          round: number
          scored_at: string | null
          season: number
        }
        ComputedFields: never
        Insert: {
          bonus_results?: Json | null
          driver_results_queued_at?: string | null
          name: string
          qualifying_at?: string | null
          race_at: string
          results?: string[] | null
          round: number
          scored_at?: string | null
          season: number
        }
        Update: {
          bonus_results?: Json | null
          driver_results_queued_at?: string | null
          name?: string
          qualifying_at?: string | null
          race_at?: string
          results?: string[] | null
          round?: number
          scored_at?: string | null
          season?: number
        }
        Relationships: []
      }
      race_results: {
        Row: {
          constructor_id: string
          constructor_name: string
          driver_code: string | null
          driver_id: string
          driver_name: string
          fastest_lap_rank: number | null
          final_position: number
          grid: number
          points: number
          position_text: string
          round: number
          season: number
          sprint_points: number
          status: string
        }
        ComputedFields: never
        Insert: {
          constructor_id: string
          constructor_name: string
          driver_code?: string | null
          driver_id: string
          driver_name: string
          fastest_lap_rank?: number | null
          final_position: number
          grid: number
          points?: number
          position_text: string
          round: number
          season: number
          sprint_points?: number
          status: string
        }
        Update: {
          constructor_id?: string
          constructor_name?: string
          driver_code?: string | null
          driver_id?: string
          driver_name?: string
          fastest_lap_rank?: number | null
          final_position?: number
          grid?: number
          points?: number
          position_text?: string
          round?: number
          season?: number
          sprint_points?: number
          status?: string
        }
        Relationships: []
      }
      site_news: {
        Row: {
          active: boolean
          body: string
          id: number
          title: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          body: string
          id?: number
          title: string
          updated_at?: string
          version?: number
        }
        Update: {
          active?: boolean
          body?: string
          id?: number
          title?: string
          updated_at?: string
          version?: number
        }
        Relationships: []
      }
      trophies: {
        Row: {
          awarded_at: string
          id: string
          league_id: string | null
          league_name: string
          member_count: number
          season: number
          total_points: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          awarded_at?: string
          id?: string
          league_id?: string | null
          league_name: string
          member_count: number
          season: number
          total_points: number
          user_id: string
        }
        Update: {
          awarded_at?: string
          id?: string
          league_id?: string | null
          league_name?: string
          member_count?: number
          season?: number
          total_points?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trophies_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
        ]
      }
      wallpaper_likes: {
        Row: {
          created_at: string
          user_id: string
          wallpaper_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id?: string
          wallpaper_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
          wallpaper_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallpaper_likes_wallpaper_id_fkey"
            columns: ["wallpaper_id"]
            isOneToOne: false
            referencedRelation: "wallpapers"
            referencedColumns: ["id"]
          },
        ]
      }
      wallpapers: {
        Row: {
          created_at: string
          credit: string | null
          driver_id: string | null
          driver_name: string | null
          file_ext: string
          height: number
          id: string
          likes_count: number
          quality: string
          status: string
          team_id: string | null
          team_name: string | null
          uploaded_by: string | null
          width: number
          year: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credit?: string | null
          driver_id?: string | null
          driver_name?: string | null
          file_ext?: string
          height: number
          id?: string
          likes_count?: number
          quality: string
          status?: string
          team_id?: string | null
          team_name?: string | null
          uploaded_by?: string | null
          width: number
          year: number
        }
        Update: {
          created_at?: string
          credit?: string | null
          driver_id?: string | null
          driver_name?: string | null
          file_ext?: string
          height?: number
          id?: string
          likes_count?: number
          quality?: string
          status?: string
          team_id?: string | null
          team_name?: string | null
          uploaded_by?: string | null
          width?: number
          year?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      activity_items: {
        Args: Record<PropertyKey, never>
        Returns: {
          actor: string
          day: string
          detail: Json
          game: string
          happened_at: string
          item_key: string
          kind: string
        }[]
      }
      activity_react: {
        Args: { p_emoji: string; p_key: string }
        Returns: undefined
      }
      admin_active_today: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_url: string
          claimed_pack: boolean
          country: string
          display_name: string
          hl_finished: boolean
          hl_played: boolean
          hl_score: number
          id: string
          played: boolean
          predicted: boolean
          solved: boolean
          username: string
          voted: boolean
        }[]
      }
      admin_activity: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_album_delete_collection: {
        Args: { p_id: string }
        Returns: boolean
      }
      admin_album_economy: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_album_list_cards: {
        Args: Record<PropertyKey, never>
        Returns: {
          active: boolean
          id: string
          kind: string
          name: string
          rarity: string
          ref_id: string
          season: number
          stats: Json
          subtitle: string
        }[]
      }
      admin_album_list_collections: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_album_save_card: {
        Args: { p_card: Json; p_create?: boolean }
        Returns: string
      }
      admin_album_save_collection: {
        Args: { p_collection: Json }
        Returns: string
      }
      admin_album_set_card_active: {
        Args: { p_active: boolean; p_id: string }
        Returns: boolean
      }
      admin_album_set_pack_rule: {
        Args: {
          p_cards: number
          p_guaranteed_rare: boolean
          p_outcome: string
          p_w_common: number
          p_w_epic: number
          p_w_legendary: number
          p_w_mythic: number
          p_w_rare: number
        }
        Returns: undefined
      }
      admin_album_set_recycle_weight: {
        Args: { p_from: string; p_to: string; p_weight: number }
        Returns: undefined
      }
      admin_album_set_settings: {
        Args: {
          p_foil_chance: number
          p_recycle_cost: number
          p_streak_bonus_days: number
        }
        Returns: undefined
      }
      admin_delete_gp_post: { Args: { p_post_id: string }; Returns: boolean }
      admin_delete_league_post: {
        Args: { p_post_id: string }
        Returns: undefined
      }
      admin_get_schedule: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_gp_posts: {
        Args: { p_limit?: number; p_search?: string }
        Returns: {
          avatar_url: string
          body: string
          created_at: string
          display_name: string
          label: string
          post_id: string
          reactions: number
          round: number
          season: number
          user_id: string
          username: string
        }[]
      }
      admin_league_posts: {
        Args: { p_limit?: number; p_search?: string }
        Returns: {
          avatar_url: string
          body: string
          created_at: string
          display_name: string
          league_id: string
          league_name: string
          post_id: string
          reactions: number
          user_id: string
          username: string
        }[]
      }
      admin_recent_users: {
        Args: { p_limit?: number }
        Returns: {
          avatar_url: string
          complete: boolean
          country: string
          created_at: string
          display_name: string
          id: string
          last_sign_in_at: string
          provider: string
          username: string
        }[]
      }
      admin_set_schedule: {
        Args: { p_game: string; p_weekday: number }
        Returns: undefined
      }
      admin_user_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      album_are_friends: { Args: { a: string; b: string }; Returns: boolean }
      album_cancel_trade: { Args: { p_trade_id: string }; Returns: boolean }
      album_card_available: { Args: { p_stats: Json }; Returns: boolean }
      album_card_is_event: { Args: { p_stats: Json }; Returns: boolean }
      album_card_json: {
        Args: { p_card: string; p_foil: boolean }
        Returns: Json
      }
      album_claim_collection: { Args: { p_collection: string }; Returns: Json }
      album_claim_event_streak: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      album_draw_cards: {
        Args: { p_extra: number; p_outcome: string; p_user: string }
        Returns: Json
      }
      album_event_streak_calc: {
        Args: { p_edition: string; p_user: string }
        Returns: {
          last_day: string
          streak: number
        }[]
      }
      album_event_streak_status: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      album_free_pack_today: { Args: Record<PropertyKey, never>; Returns: Json }
      album_friend_card_status: {
        Args: { p_cards: string[]; p_friend: string }
        Returns: {
          card_id: string
          has_card: boolean
          has_foil: boolean
        }[]
      }
      album_get_collection: {
        Args: Record<PropertyKey, never>
        Returns: {
          card_id: string
          foil_quantity: number
          kind: string
          name: string
          quantity: number
          rarity: string
          ref_id: string
          season: number
          stats: Json
          subtitle: string
        }[]
      }
      album_get_collections: { Args: Record<PropertyKey, never>; Returns: Json }
      album_get_friend_duplicates: { Args: { p_friend: string }; Returns: Json }
      album_get_recycle_info: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      album_get_trade_friends: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_url: string
          display_name: string
          duplicates: number
          user_id: string
          username: string
        }[]
      }
      album_grant_card: {
        Args: { p_card: string; p_foil: boolean; p_user: string }
        Returns: boolean
      }
      album_list_trades: { Args: Record<PropertyKey, never>; Returns: Json }
      album_open_daily_pack: { Args: Record<PropertyKey, never>; Returns: Json }
      album_open_free_pack: { Args: Record<PropertyKey, never>; Returns: Json }
      album_pick_card: { Args: { p_rarity: string }; Returns: string }
      album_pick_event_card: { Args: { p_min_rare?: boolean }; Returns: string }
      album_pick_rarity: {
        Args: {
          p_min_rare: boolean
          w_common: number
          w_epic: number
          w_legendary: number
          w_mythic: number
          w_rare: number
        }
        Returns: string
      }
      album_propose_trade: {
        Args: {
          p_get_card: string
          p_get_foil: boolean
          p_give_card: string
          p_give_foil: boolean
          p_to: string
        }
        Returns: string
      }
      album_recycle: { Args: { p_rarity: string }; Returns: Json }
      album_respond_trade: {
        Args: { p_accept: boolean; p_trade_id: string }
        Returns: boolean
      }
      album_spare: {
        Args: { p_card: string; p_foil: boolean; p_user: string }
        Returns: number
      }
      album_sync_cards: { Args: { p_cards: Json }; Returns: number }
      album_today_pack: { Args: Record<PropertyKey, never>; Returns: Json }
      album_tradable: {
        Args: { p_card: string; p_foil: boolean; p_user: string }
        Returns: number
      }
      all_distinct: { Args: { items: string[] }; Returns: boolean }
      arcade_drivers: { Args: Record<PropertyKey, never>; Returns: Json }
      arcade_guess: { Args: { p_game: string; p_guess: string }; Returns: Json }
      arcade_mates: { Args: { p_driver: string }; Returns: Json }
      arcade_path: { Args: { p_driver: string }; Returns: Json }
      arcade_pick: {
        Args: { p_difficulty: string; p_game: string }
        Returns: string
      }
      arcade_signature: { Args: { p_driver: string }; Returns: string }
      arcade_start: {
        Args: { p_difficulty: string; p_game: string }
        Returns: Json
      }
      arcade_state: { Args: { p_game: string }; Returns: Json }
      arcade_status: { Args: Record<PropertyKey, never>; Returns: Json }
      award_trophies: { Args: { p_season: number }; Returns: number }
      bingo_get_style: { Args: { p_season: number }; Returns: Json }
      bingo_save_style: {
        Args: { p_season: number; p_style: Json }
        Returns: undefined
      }
      bonus_points: { Args: { answers: Json; results: Json }; Returns: number }
      challenge_has_started: {
        Args: { p_date: string; p_game: string; p_user: string }
        Returns: boolean
      }
      challenge_progress: {
        Args: { p_date: string; p_game: string; p_user: string }
        Returns: Json
      }
      create_league: { Args: { p_name: string }; Returns: string }
      delete_gp_post: { Args: { p_post_id: string }; Returns: boolean }
      delete_league_post: { Args: { p_post_id: string }; Returns: boolean }
      dg_cmp: { Args: { a: number; b: number }; Returns: string }
      dg_ensure_today: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          item_id: string
          play_date: string
        }
        SetofOptions: {
          from: "*"
          to: "dg_daily"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      dg_feedback: {
        Args: {
          g: Omit<
            Database["public"]["Tables"]["hl_items"]["Row"],
            Database["public"]["Tables"]["hl_items"]["ComputedFields"]
          >
          s: Omit<
            Database["public"]["Tables"]["hl_items"]["Row"],
            Database["public"]["Tables"]["hl_items"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      dg_get_game: { Args: Record<PropertyKey, never>; Returns: Json }
      dg_list_drivers: { Args: Record<PropertyKey, never>; Returns: Json }
      dg_open_pack: { Args: Record<PropertyKey, never>; Returns: Json }
      dg_submit: { Args: { p_guess: string }; Returns: Json }
      dg_today_pack: { Args: Record<PropertyKey, never>; Returns: Json }
      dotd_get: {
        Args: { p_round: number; p_season: number }
        Returns: {
          my_vote: string
          status: string
          tally: Json
          total_votes: number
        }[]
      }
      dotd_season_ranking: {
        Args: { p_season: number }
        Returns: {
          awards: number
          driver_id: string
          total_votes: number
        }[]
      }
      dotd_vote: {
        Args: { p_driver: string; p_round: number; p_season: number }
        Returns: {
          result: string
        }[]
      }
      friend_activity: { Args: Record<PropertyKey, never>; Returns: Json }
      game_challenge_friend: { Args: { p_friend: string }; Returns: string }
      game_challenge_respond: {
        Args: { p_accept: boolean; p_challenge: string }
        Returns: string
      }
      game_circuit_list: {
        Args: Record<PropertyKey, never>
        Returns: {
          city: string
          id: string
          name: string
        }[]
      }
      game_clues: {
        Args: { p_circuit: string; p_misses: number }
        Returns: Json
      }
      game_date: { Args: Record<PropertyKey, never>; Returns: string }
      game_ensure_today: { Args: Record<PropertyKey, never>; Returns: string }
      game_get_puzzle: {
        Args: Record<PropertyKey, never>
        Returns: {
          answer_id: string
          clues: Json
          is_finished: boolean
          is_solved: boolean
          max_attempts: number
          my_guesses: string[]
          puzzle_date: string
          puzzle_path: string
          streak: number
        }[]
      }
      game_of_day: { Args: { p_date?: string }; Returns: string }
      game_streak: { Args: { p_user: string }; Returns: number }
      game_submit_guess: {
        Args: { p_guess: string; p_prior_misses?: number }
        Returns: {
          answer_id: string
          attempts_used: number
          clues: Json
          is_correct: boolean
          is_finished: boolean
          streak: number
        }[]
      }
      game_today_info: { Args: Record<PropertyKey, never>; Returns: Json }
      game_today_progress: { Args: Record<PropertyKey, never>; Returns: Json }
      game_weekly_friends_leaderboard: {
        Args: { p_week_offset?: number }
        Returns: {
          avatar_url: string
          display_name: string
          solved_days: number
          total_points: number
          user_id: string
          username: string
        }[]
      }
      game_weekly_leaderboard: {
        Args: { p_week_offset?: number }
        Returns: {
          avatar_url: string
          display_name: string
          solved_days: number
          total_points: number
          user_id: string
          username: string
        }[]
      }
      games_ranking: {
        Args: { p_friends: boolean; p_period: string }
        Returns: {
          avatar_url: string
          display_name: string
          points: number
          streak: number
          user_id: string
          username: string
          won: number
        }[]
      }
      get_friend_predictions: {
        Args: { p_season: number; p_user_id: string }
        Returns: {
          picks: string[]
          points: number
          race_name: string
          results: string[]
          round: number
        }[]
      }
      get_friends: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_url: string
          display_name: string
          relation: string
          user_id: string
          username: string
        }[]
      }
      get_friends_leaderboard: {
        Args: { p_season: number }
        Returns: {
          avatar_url: string
          display_name: string
          scored_races: number
          total_points: number
          user_id: string
          username: string
        }[]
      }
      get_gp_wall: {
        Args: {
          p_before?: string
          p_limit?: number
          p_round: number
          p_season: number
        }
        Returns: {
          avatar_url: string
          body: string
          can_delete: boolean
          created_at: string
          display_name: string
          post_id: string
          reactions: Json
          user_id: string
          username: string
        }[]
      }
      get_leaderboard: {
        Args: { p_season: number }
        Returns: {
          avatar_url: string
          display_name: string
          scored_races: number
          total_points: number
          user_id: string
          username: string
        }[]
      }
      get_league_info: {
        Args: { p_league_id: string }
        Returns: {
          active: boolean
          invite_code: string
          is_owner: boolean
          league_id: string
          member_count: number
          min_members: number
          name: string
        }[]
      }
      get_league_invite: {
        Args: { p_code: string }
        Returns: {
          league_name: string
          member_count: number
          owner_name: string
        }[]
      }
      get_league_leaderboard: {
        Args: { p_league_id: string; p_season: number }
        Returns: {
          avatar_url: string
          display_name: string
          scored_races: number
          total_points: number
          user_id: string
          username: string
        }[]
      }
      get_league_wall: {
        Args: { p_before?: string; p_league_id: string; p_limit?: number }
        Returns: {
          avatar_url: string
          body: string
          can_delete: boolean
          created_at: string
          display_name: string
          post_id: string
          reactions: Json
          user_id: string
          username: string
        }[]
      }
      get_my_challenges: { Args: Record<PropertyKey, never>; Returns: Json }
      get_my_leagues: {
        Args: Record<PropertyKey, never>
        Returns: {
          active: boolean
          invite_code: string
          is_owner: boolean
          league_id: string
          member_count: number
          name: string
        }[]
      }
      get_my_wrapped: { Args: { p_season?: number }; Returns: Json }
      get_profile_album: {
        Args: { p_user_id: string }
        Returns: {
          foil_count: number
          owned_count: number
          top_cards: Json
          total_count: number
        }[]
      }
      get_profile_badge_stats: {
        Args: { p_user_id: string }
        Returns: {
          dotd_vote_count: number
          friend_count: number
          game_first_try: number
          game_solved: number
          pred_best_points: number
          pred_exact_hits: number
          pred_perfect_podiums: number
          pred_races: number
          streak_best: number
          streak_current: number
        }[]
      }
      get_profile_favorites: {
        Args: { p_user_id: string }
        Returns: {
          item_id: string
          kind: string
        }[]
      }
      get_profile_trophies: {
        Args: { p_user_id: string }
        Returns: {
          awarded_at: string
          league_name: string
          member_count: number
          season: number
          total_points: number
          trophy_id: string
        }[]
      }
      get_public_profile: {
        Args: { p_season: number; p_user_id: string }
        Returns: {
          avatar_url: string
          bio: string
          country: string
          display_name: string
          header_pos_x: number
          header_pos_y: number
          header_url: string
          header_zoom: number
          relation: string
          scored_races: number
          total_points: number
          user_id: string
          username: string
        }[]
      }
      get_season_results: {
        Args: { p_season: number }
        Returns: {
          constructor_id: string
          constructor_name: string
          driver_code: string
          driver_id: string
          driver_name: string
          fastest_lap_rank: number
          final_position: number
          grid: number
          points: number
          position_text: string
          race_name: string
          round: number
          sprint_points: number
          status: string
        }[]
      }
      get_user_album: { Args: { p_user_id: string }; Returns: Json }
      get_wallpaper_uploaders: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_url: string
          display_name: string
          user_id: string
          username: string
        }[]
      }
      grid_build: { Args: { p_difficulty: string }; Returns: undefined }
      grid_close: { Args: { p_user: string }; Returns: undefined }
      grid_guess: { Args: { p_cell: number; p_driver: string }; Returns: Json }
      grid_has: { Args: { p_driver: string; p_team: string }; Returns: boolean }
      grid_match: { Args: { c: Json; p_driver: string }; Returns: boolean }
      grid_remove: { Args: { p_cell: number }; Returns: Json }
      grid_start: { Args: { p_difficulty: string }; Returns: Json }
      grid_state: { Args: Record<PropertyKey, never>; Returns: Json }
      grid_surrender: { Args: Record<PropertyKey, never>; Returns: Json }
      hl_ensure_today: {
        Args: Record<PropertyKey, never>
        Returns: {
          item_ids: string[]
          play_date: string
          stats: string[]
        }
        SetofOptions: {
          from: "*"
          to: "hl_daily"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      hl_get_game: { Args: Record<PropertyKey, never>; Returns: Json }
      hl_open_pack: { Args: Record<PropertyKey, never>; Returns: Json }
      hl_stat_value: {
        Args: {
          i: Omit<
            Database["public"]["Tables"]["hl_items"]["Row"],
            Database["public"]["Tables"]["hl_items"]["ComputedFields"]
          >
          s: string
        }
        Returns: number
      }
      hl_submit: { Args: { p_pick: string; p_round: number }; Returns: Json }
      hl_today_pack: { Args: Record<PropertyKey, never>; Returns: Json }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      join_league: {
        Args: { p_code: string }
        Returns: {
          join_status: string
          joined_league_id: string
        }[]
      }
      league_min_members: { Args: Record<PropertyKey, never>; Returns: number }
      leave_league: { Args: { p_league_id: string }; Returns: boolean }
      odd_build: { Args: { p_difficulty: string }; Returns: undefined }
      odd_guess: { Args: { p_driver: string }; Returns: Json }
      odd_start: { Args: { p_difficulty: string }; Returns: Json }
      odd_state: { Args: Record<PropertyKey, never>; Returns: Json }
      post_to_gp: {
        Args: { p_body: string; p_round: number; p_season: number }
        Returns: string
      }
      post_to_league: {
        Args: { p_body: string; p_league_id: string }
        Returns: string
      }
      queue_daily_game_reminders: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      queue_dotd_open_notifications: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      queue_free_pack_reminders: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      queue_gp_wall_open_notifications: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      queue_prediction_reminders: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      remove_friend: { Args: { p_user_id: string }; Returns: boolean }
      respond_friend_request: {
        Args: { p_accept: boolean; p_requester_id: string }
        Returns: boolean
      }
      save_push_subscription: {
        Args: {
          p_auth_key: string
          p_endpoint: string
          p_p256dh: string
          p_user_agent: string
        }
        Returns: undefined
      }
      score_race: {
        Args: {
          p_bonus?: Json
          p_results: string[]
          p_round: number
          p_season: number
        }
        Returns: number
      }
      score_race_system: {
        Args: { p_results: string[]; p_round: number; p_season: number }
        Returns: number
      }
      search_profiles: {
        Args: { p_query: string }
        Returns: {
          avatar_url: string
          display_name: string
          relation: string
          user_id: string
          username: string
        }[]
      }
      send_friend_request: { Args: { p_user_id: string }; Returns: string }
      send_test_notification: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      set_profile_showcase: { Args: { p_cards: string[] }; Returns: undefined }
      sync_race_results: {
        Args: { p_round: number; p_rows: Json; p_season: number }
        Returns: number
      }
      toggle_gp_post_reaction: {
        Args: { p_emoji: string; p_post_id: string }
        Returns: boolean
      }
      toggle_post_reaction: {
        Args: { p_emoji: string; p_post_id: string }
        Returns: boolean
      }
      username_available: { Args: { candidate: string }; Returns: boolean }
      word_guess: { Args: { p_word: string }; Returns: Json }
      word_norm: { Args: { p: string }; Returns: string }
      word_pick: { Args: { p_difficulty: string }; Returns: string }
      word_score: {
        Args: { p_answer: string; p_guess: string }
        Returns: string
      }
      word_start: { Args: { p_difficulty: string }; Returns: Json }
      word_state: { Args: Record<PropertyKey, never>; Returns: Json }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
    Enums: {},
  },
} as const
