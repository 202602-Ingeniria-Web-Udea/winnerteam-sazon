export type Role = "ADMIN" | "USER";
export type ChatRole = "user" | "assistant";

export interface ChatMsg {
  role: ChatRole;
  content: string;
}

export interface Preferences {
  restrictions?: string[]; // vegetariano, sin gluten, etc.
  allergies?: string[];
  skill?: "principiante" | "intermedio" | "avanzado";
  time_minutes?: number; // tiempo disponible por comida
  servings?: number;
  likes?: string;
  dislikes?: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: Role;
  preferences: Preferences;
}
