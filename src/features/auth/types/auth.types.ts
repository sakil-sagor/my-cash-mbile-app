export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  hasPassword: boolean;
  createdAt: string | null;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  name?: string;
}
