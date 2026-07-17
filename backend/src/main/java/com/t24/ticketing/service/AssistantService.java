package com.t24.ticketing.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.t24.ticketing.dto.AssistantMessageDTO;
import com.t24.ticketing.dto.AssistantRequest;
import com.t24.ticketing.dto.AssistantResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Assistant proxy using the OpenAI-compatible Chat Completions API.
 * Works with Groq, OpenRouter, OpenAI, or a local Ollama server just by
 * changing assistant.base-url / assistant.api-key / assistant.model.
 */
@Service
@Slf4j
public class AssistantService {

    private static final String SYSTEM_PROMPT = """
            Tu es l'assistant virtuel du portail T24 Ticketing d'Umnia Bank.
            Ton rôle est d'aider les utilisateurs (agents d'agence, techniciens support, administrateurs)
            à utiliser l'application et à comprendre la gestion des incidents de production Core Banking.

            Règles :
            - Réponds toujours en français, de manière claire et concise.
            - Explique comment créer un ticket, ajouter une pièce jointe, suivre le statut
              (OUVERT, EN_COURS, RESOLU, CLOTURE), affecter un ticket, ou discuter via le chat du ticket.
            - Donne des conseils de dépannage IT génériques quand c'est pertinent.
            - Ne demande jamais de mot de passe ni d'information sensible.
            - Si une question sort du périmètre de l'application, réponds brièvement et poliment.
            """;

    private final RestClient restClient;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final String apiKey;
    private final String model;

    public AssistantService(
            @Value("${assistant.base-url}") String baseUrl,
            @Value("${assistant.api-key}") String apiKey,
            @Value("${assistant.model}") String model) {
        this.restClient = RestClient.builder().baseUrl(baseUrl).build();
        this.apiKey = apiKey;
        this.model = model;
    }

    public AssistantResponse chat(AssistantRequest request) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException(
                    "L'assistant n'est pas configuré. Renseignez assistant.api-key dans la configuration.");
        }

        List<Map<String, Object>> messages = new ArrayList<>();
        messages.add(message("system", SYSTEM_PROMPT));

        if (request.getHistory() != null) {
            for (AssistantMessageDTO m : request.getHistory()) {
                if (m.getText() == null || m.getText().isBlank()) {
                    continue;
                }
                String role = "model".equalsIgnoreCase(m.getRole()) || "assistant".equalsIgnoreCase(m.getRole())
                        ? "assistant"
                        : "user";
                messages.add(message(role, m.getText()));
            }
        }
        messages.add(message("user", request.getMessage()));

        Map<String, Object> body = Map.of(
                "model", model,
                "messages", messages,
                "temperature", 0.3);

        try {
            JsonNode response = restClient.post()
                    .uri("/chat/completions")
                    .header("Authorization", "Bearer " + apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(JsonNode.class);

            String reply = extractReply(response);
            return new AssistantResponse(reply);
        } catch (RestClientResponseException e) {
            String detail = extractApiError(e.getResponseBodyAsString());
            log.error("Assistant API error {} : {}", e.getStatusCode(), e.getResponseBodyAsString());
            throw new IllegalStateException("Assistant indisponible (" + e.getStatusCode().value() + ") : " + detail);
        } catch (Exception e) {
            log.error("Erreur lors de l'appel à l'API de l'assistant", e);
            throw new IllegalStateException("L'assistant est momentanément indisponible : " + e.getMessage());
        }
    }

    private String extractApiError(String responseBody) {
        if (responseBody == null || responseBody.isBlank()) {
            return "réponse vide de l'API";
        }
        try {
            JsonNode root = objectMapper.readTree(responseBody);
            JsonNode message = root.path("error").path("message");
            if (!message.isMissingNode()) {
                return message.asText();
            }
        } catch (Exception ignored) {
            // fall through
        }
        return responseBody.length() > 300 ? responseBody.substring(0, 300) : responseBody;
    }

    private Map<String, Object> message(String role, String content) {
        return Map.of("role", role, "content", content);
    }

    private String extractReply(JsonNode response) {
        if (response == null) {
            return "Je n'ai pas pu générer de réponse.";
        }
        JsonNode choices = response.path("choices");
        if (choices.isArray() && !choices.isEmpty()) {
            String text = choices.get(0).path("message").path("content").asText("");
            if (!text.isBlank()) {
                return text.trim();
            }
        }
        return "Je n'ai pas pu générer de réponse.";
    }
}
