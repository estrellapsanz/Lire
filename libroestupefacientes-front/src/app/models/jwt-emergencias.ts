export interface JwtEmergencias {
  sub: string;
  name: string;
  roles: string[];
  exp: number;
  iat: number;
}
