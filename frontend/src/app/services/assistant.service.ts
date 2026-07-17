import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface AssistantMessage {
    role: 'user' | 'model';
    text: string;
}

export interface AssistantResponse {
    reply: string;
}

@Injectable({ providedIn: 'root' })
export class AssistantService {
    private url = `${environment.apiBaseUrl}/assistant`;

    constructor(private http: HttpClient) { }

    chat(message: string, history: AssistantMessage[]): Observable<AssistantResponse> {
        return this.http.post<AssistantResponse>(`${this.url}/chat`, { message, history });
    }
}
