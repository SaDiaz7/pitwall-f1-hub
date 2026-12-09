export type ChallengeOutcome =
  | "invited" // te retaron y todavía no respondiste
  | "awaiting" // retaste y el otro todavía no respondió
  | "declined" // el reto fue rechazado
  | "void" // el retado jugó sin aceptar: reto anulado
  | "pending" // aceptado, en juego
  | "won"
  | "lost"
  | "draw"
  | "expired";

export interface ChallengeOther {
  user_id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
}

export interface ChallengeItem {
  id: string;
  play_date: string;
  game: string;
  direction: "sent" | "received";
  outcome: ChallengeOutcome;
  my_finished: boolean;
  my_score: number | null;
  their_finished: boolean;
  their_score: number | null;
  other: ChallengeOther;
}

export interface ChallengeRecord {
  wins: number;
  losses: number;
  draws: number;
  other: ChallengeOther;
}

export interface ChallengesData {
  today: string;
  items: ChallengeItem[];
  records: ChallengeRecord[];
}