export interface AuthUser {
  id: string;
  phone: string;
  formatted_phone: string;
  email: string;
  full_name: string;
  role: string;
  avatar_url: string | null;
  initials: string;
}

export interface LoginResponse {
  access: string;
  refresh: string;
  session_id: string;
  user: AuthUser;
}

export interface UserSessionItem {
  id: string;
  device: string;
  location: string;
  ip_address: string | null;
  last_active: string;
  is_current: boolean;
}