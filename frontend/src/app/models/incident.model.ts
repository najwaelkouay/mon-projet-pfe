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

export interface DomaineDTO {
    id: number;
    name: string;
}

export interface IncidentTypeDTO {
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

export interface IncidentDashboardDTO {
    id: number;
    reference: string;
    domaine: string;
    description: string;
    status: IncidentStatus;
    priorite: IncidentPriority;
    createdAt: string;
    resolvedAt?: string;
    createdByUsername: string;
    createdByAgenceCode?: string;
    createdByAgenceNom?: string;
}

export interface IncidentAssignmentDTO {
    id: number;
    reference: string;
    domaine: string;
    status: IncidentStatus;
    priorite: IncidentPriority;
    createdByUsername: string;
    createdByAgenceNom?: string;
    handledById?: number;
    handledByUsername?: string;
    createdAt: string;
}

export interface IncidentResponseDTO {
    id: number;
    reference: string;
    domaine: string;
    description: string;
    status: IncidentStatus;
    priorite: IncidentPriority;
    createdAt: string;
    resolvedAt?: string;
    createdByUsername: string;
    createdByAgenceCode?: string;
    createdByAgenceNom?: string;
    handledByUsername?: string;
    attachment?: string;
    rex?: KnowledgeBaseRexDTO;
}

export interface IncidentCreateDTO {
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
    senderRole?: string;
    attachment?: string;
}

export interface MessageCreateDTO {
    incidentId: number;
    content: string;
    attachment?: string;
}
