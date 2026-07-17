import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
    IncidentCreateDTO,
    IncidentDashboardDTO,
    IncidentAssignmentDTO,
    IncidentResponseDTO,
    DomaineDTO,
    MessageDTO,
    MessageCreateDTO
} from '../models/incident.model';

@Injectable({
    providedIn: 'root'
})
export class IncidentService {
    private apiIncidents = `${environment.apiBaseUrl}/incidents`;
    private apiMessages = `${environment.apiBaseUrl}/messages`;

    constructor(private http: HttpClient) { }

    createIncident(dto: IncidentCreateDTO): Observable<IncidentResponseDTO> {
        return this.http.post<IncidentResponseDTO>(this.apiIncidents, dto);
    }

    getDashboardIncidents(): Observable<IncidentDashboardDTO[]> {
        return this.http.get<IncidentDashboardDTO[]>(`${this.apiIncidents}/dashboard`);
    }

    getAssignments(): Observable<IncidentAssignmentDTO[]> {
        return this.http.get<IncidentAssignmentDTO[]>(`${this.apiIncidents}/assignments`);
    }

    getAssignedIncidents(): Observable<IncidentResponseDTO[]> {
        return this.http.get<IncidentResponseDTO[]>(`${this.apiIncidents}/assigned`);
    }

    getMyIncidents(): Observable<IncidentResponseDTO[]> {
        return this.http.get<IncidentResponseDTO[]>(`${this.apiIncidents}/my`);
    }

    getAllIncidents(): Observable<IncidentResponseDTO[]> {
        return this.http.get<IncidentResponseDTO[]>(`${this.apiIncidents}/all`);
    }

    processIncident(id: number): Observable<IncidentResponseDTO> {
        return this.http.put<IncidentResponseDTO>(`${this.apiIncidents}/${id}/process`, {});
    }

    resolveIncident(id: number): Observable<IncidentResponseDTO> {
        return this.http.put<IncidentResponseDTO>(`${this.apiIncidents}/${id}/resolve`, {});
    }

    closeIncident(id: number): Observable<IncidentResponseDTO> {
        return this.http.patch<IncidentResponseDTO>(`${this.apiIncidents}/${id}/close`, {});
    }

    getDomaines(): Observable<DomaineDTO[]> {
        return this.http.get<DomaineDTO[]>(`${this.apiIncidents}/domaines`);
    }

    getMessages(incidentId: number): Observable<MessageDTO[]> {
        return this.http.get<MessageDTO[]>(`${this.apiMessages}/incident/${incidentId}`);
    }

    postMessage(dto: MessageCreateDTO): Observable<MessageDTO> {
        return this.http.post<MessageDTO>(this.apiMessages, dto);
    }
}
