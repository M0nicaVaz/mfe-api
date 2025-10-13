export type User = {
  id: string;
  email: string;
  password: string;
  name: string;
  created_at: string;
};

export type UserDTO = Omit<User, 'password'>;

export type RegisterInput = {
  email: string;
  password: string;
  name: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type AuthResponse = {
  user: UserDTO;
  token: string;
};

export type JWTPayload = {
  userId: string;
  email: string;
};
