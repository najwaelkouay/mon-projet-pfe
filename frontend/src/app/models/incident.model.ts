export enum IncidentType {
    COB = 'COB',
    INTERFACE = 'INTERFACE',
    PAIEMENT = 'PAIEMENT'
}

export enum IncidentStatus {
    OUVERT = 'OUVERT',
    EN_COURS = 'EN_COURS',
    RESOLU = 'RESOLU',
    CLOTURE = 'CLOTURE'
}

export enum IncidentPriority {
    BASSE = 'BASSE',
    MOYENNE = 'MOYENNE',
    HAUTE = 'HAUTE',
    CRITIQUE = 'CRITIQUE'
}

export interface KnowledgeBaseRexDTO {
    id?: number;
    errorCodeT24: string;
    solutionText: string;
    scriptContent?: string;
}

export interface KnowledgeBaseRexCreateDTO {
    errorCodeT24: string;
    solutionText: string;
    scriptContent?: string;
    incidentId: number;
}

export interface IncidentResponseDTO {
    id: number;
    reference: string;
    type: IncidentType;
    description: string;
    status: IncidentStatus;
    priorite: IncidentPriority;
    createdAt: string;
    resolvedAt?: string;
    createdByUsername: string;
    handledByUsername?: string;
    rex?: KnowledgeBaseRexDTO;
}

export interface IncidentCreateDTO {
    type: IncidentType;
    description: string;
    priorite: IncidentPriority;
}
