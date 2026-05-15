import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface UtilisateurDTO { id: number; username: string; email: string; agenceCode: string; roleLabel: string; domaineName?: string; privileges?: string[]; }
export interface RoleDTO { id: number; label: string; privileges?: string[]; }
export interface AgenceDTO { id: number; code: string; nom: string; ville: string; }
export interface DomaineDTO { id: number; name: string; }
export interface IncidentTypeDTO { id: number; name: string; }
export interface PrivilegeDTO { id: number; name: string; }

export interface UtilisateurCreateDTO { username: string; email: string; password?: string; roleId: number; agenceId: number; domaineId?: number; }
export interface RoleCreateDTO { label: string; privilegeIds?: number[]; }
export interface AgenceCreateDTO { code: string; nom: string; ville: string; }

@Injectable({ providedIn: 'root' })
export class AdminService {
    private url = 'http://localhost:8081/api/admin';

    constructor(private http: HttpClient) { }

    /* USERS */
    getUtilisateurs(): Observable<UtilisateurDTO[]> { return this.http.get<UtilisateurDTO[]>(`${this.url}/utilisateurs`); }
    createUtilisateur(dto: UtilisateurCreateDTO): Observable<UtilisateurDTO> { return this.http.post<UtilisateurDTO>(`${this.url}/utilisateurs`, dto); }
    updateUtilisateur(id: number, dto: UtilisateurCreateDTO): Observable<UtilisateurDTO> { return this.http.put<UtilisateurDTO>(`${this.url}/utilisateurs/${id}`, dto); }
    deleteUtilisateur(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/utilisateurs/${id}`); }

    /* ROLES */
    getRoles(): Observable<RoleDTO[]> { return this.http.get<RoleDTO[]>(`${this.url}/roles`); }
    createRole(dto: RoleCreateDTO): Observable<RoleDTO> { return this.http.post<RoleDTO>(`${this.url}/roles`, dto); }
    updateRole(id: number, dto: RoleCreateDTO): Observable<RoleDTO> { return this.http.put<RoleDTO>(`${this.url}/roles/${id}`, dto); }
    deleteRole(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/roles/${id}`); }

    assignRoleToUser(userId: number, roleId: number): Observable<UtilisateurDTO> { return this.http.post<UtilisateurDTO>(`${this.url}/utilisateurs/${userId}/roles/${roleId}`, {}); }

    /* PRIVILEGES */
    getPrivileges(): Observable<PrivilegeDTO[]> { return this.http.get<PrivilegeDTO[]>(`${this.url}/privileges`); }

    /* AGENCES */
    getAgences(): Observable<AgenceDTO[]> { return this.http.get<AgenceDTO[]>(`${this.url}/agences`); }
    createAgence(dto: AgenceCreateDTO): Observable<AgenceDTO> { return this.http.post<AgenceDTO>(`${this.url}/agences`, dto); }
    updateAgence(id: number, dto: AgenceCreateDTO): Observable<AgenceDTO> { return this.http.put<AgenceDTO>(`${this.url}/agences/${id}`, dto); }
    deleteAgence(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/agences/${id}`); }

    /* DOMAINES */
    getDomaines(): Observable<DomaineDTO[]> { return this.http.get<DomaineDTO[]>(`${this.url}/domaines`); }
    createDomaine(dto: DomaineDTO): Observable<DomaineDTO> { return this.http.post<DomaineDTO>(`${this.url}/domaines`, dto); }
    deleteDomaine(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/domaines/${id}`); }

    /* INCIDENT TYPES */
    getTypes(): Observable<IncidentTypeDTO[]> { return this.http.get<IncidentTypeDTO[]>(`${this.url}/types`); }
    createType(dto: IncidentTypeDTO): Observable<IncidentTypeDTO> { return this.http.post<IncidentTypeDTO>(`${this.url}/types`, dto); }
    deleteType(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/types/${id}`); }
}
