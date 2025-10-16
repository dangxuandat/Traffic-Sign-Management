/**
 * JWT Payload interface
 */
export interface JwtPayload {
  sub: number; // User ID
  username: string;
  email: string;
  role: 'user' | 'admin' | 'staff';
}

