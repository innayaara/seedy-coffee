export type Role = 'admin' | 'staff';

export interface AuthUser {
  id: number;
  name: string;
  role: Role;
}

export interface LoginInput {
  email: string;
  password: string;
}
