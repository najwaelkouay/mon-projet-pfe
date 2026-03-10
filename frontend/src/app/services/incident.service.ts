import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
    IncidentCreateDTO,
    IncidentResponseDTO,
    KnowledgeBaseRexCreateDTO,
    KnowledgeBaseRexDTO
} from '../models/incident.model';

@Injectable({
    providedIn: 'root'
})
export class IncidentService {
    private apiIncidents = 'http://localhost:8081/api/incidents';
    private apiKb = 'http://localhost:8081/api/knowledge-base';

    constructor(private http: HttpClient) { }

    createIncident(dto: IncidentCreateDTO): Observable<IncidentResponseDTO> {
        return this.http.post<IncidentResponseDTO>(this.apiIncidents, dto);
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

    getMTTR(): Observable<{ averageMTTR_Hours: number }> {
        return this.http.get<{ averageMTTR_Hours: number }>(`${this.apiIncidents}/mttr`);
    }

    createRex(dto: KnowledgeBaseRexCreateDTO): Observable<KnowledgeBaseRexDTO> {
        return this.http.post<KnowledgeBaseRexDTO>(this.apiKb, dto);
    }

    searchRex(errorCode: string): Observable<KnowledgeBaseRexDTO> {
        return this.http.get<KnowledgeBaseRexDTO>(`${this.apiKb}/search?errorCode=${errorCode}`);
    }
}
