export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "admin_ogcai" | "cooperation_official" | "viewer";
  department: string;
  canReport?: boolean;
}
