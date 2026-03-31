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

export interface IncidentTypeDTO {
    id: number;
    name: string;
}

export interface DomaineDTO {
    id: number;
    name: string;
}

export interface KnowledgeBaseRexDTO {
    id?: number;
    errorCodeT24: string;
    solutionText: string;
    scriptContent?: string;
    attachment?: string;
}

export interface KnowledgeBaseRexCreateDTO {
    errorCodeT24: string;
    solutionText: string;
    scriptContent?: string;
    attachment?: string;
    incidentId: number;
}

export interface IncidentResponseDTO {
    id: number;
    reference: string;
    type: string;
    domaine: string;
    description: string;
    status: IncidentStatus;
    priorite: IncidentPriority;
    createdAt: string;
    resolvedAt?: string;
    createdByUsername: string;
    handledByUsername?: string;
    attachment?: string;
    rex?: KnowledgeBaseRexDTO;
}

export interface IncidentCreateDTO {
    typeId: number;
    domaineId: number;
    description: string;
    priorite: IncidentPriority;
    attachment?: string;
}

export interface MessageDTO {
    id: number;
    content: string;
    createdAt: string;
    senderUsername: string;
    attachment?: string;
}

export interface MessageCreateDTO {
    incidentId: number;
    content: string;
    attachment?: string;
}
