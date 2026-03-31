export interface AuthResponse {
    token: string;
    username: string;
    role: string;
    privileges: string[];
}

export interface AuthRequest {
    username: string;
    password?: string;
}
