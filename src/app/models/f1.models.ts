export interface ApiResponse<T> {
  data: T;
  error?: {
    message?: string;
  };
}

export interface GrandPrix {
  id: string;
  round: number;
  name: string;
  circuit_name?: string;
  country?: string;
  start_date?: string;
  end_date?: string;
}

export interface Session {
  id: string;
  session_type: string;
  starts_at?: string;
}

export interface SessionResult {
  position?: number;
  driver_id: string;
  driver_name: string;
  driver_code?: string;
  team_name?: string;
  time?: string;
  status?: string;
  gap?: string;
  points?: number | string;
}

export interface Driver {
  id: string;
  name: string;
  code?: string;
  driver_number?: number | string;
  nationality?: string;
  image_url?: string;
  headshot_url?: string;
  photo_url?: string;
  biography?: string;
  bio?: string;
}

export interface DriverResultItem {
  grand_prix_id: string;
  grand_prix_name: string;
  round: number;
  session_type: string;
  position?: number;
  status?: string;
  team_name?: string;
}

export interface DriverProfileResponse {
  driver: Driver;
  results?: DriverResultItem[];
}

export interface DriverCareerStats {
  titles?: number;
  podiums?: number;
  poles?: number;
}

export interface TeamManager {
  full_name?: string;
  name?: string;
  role?: string;
  nationality?: string;
  active_from?: string | number;
}

export interface TeamHistoryItem {
  year: number | string;
  position?: number;
  position_text?: string;
  points?: number | string;
}

export interface Team {
  id: string;
  name: string;
  full_name?: string;
  country?: string;
  base?: string;
  image_url?: string;
  logo_url?: string;
  constructors_titles?: number;
  drivers_titles?: number;
  wins?: number;
  poles?: number;
  first_entry?: string | number;
  drivers?: Driver[];
  managers?: TeamManager[];
  championship_history?: TeamHistoryItem[];
  title_years?: (string | number)[];
}

export interface TeamChampionships {
  history?: TeamHistoryItem[];
  title_years?: (string | number)[];
}

export interface SeasonComment {
  id: number | string;
  display_name: string;
  comment: string;
  created_at?: string;
}

export interface CreateSeasonCommentPayload {
  display_name: string;
  comment: string;
}
