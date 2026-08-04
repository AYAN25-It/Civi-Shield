package com.civishield.backend.ai;

import com.civishield.backend.config.AppProperties;
import com.civishield.backend.exception.AiServiceException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

/**
 * REST client for an optional local Python/FastAPI leak-prediction service.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class AiClient {

    private final RestTemplate restTemplate;
    private final AppProperties appProperties;

    public AiPredictionResult predict(AiPredictionRequest request) {

        String url = appProperties.getAiService().getBaseUrl()
                + appProperties.getAiService().getPredictEndpoint();

        try {

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<AiPredictionRequest> entity =
                    new HttpEntity<>(request, headers);

            // DEBUG: Print the JSON object being sent to FastAPI
            log.info("Sending AI request: {}", request);

            AiPredictionResult result =
                    restTemplate.postForObject(url, entity, AiPredictionResult.class);

            if (result == null) {
                throw new AiServiceException("AI service returned an empty response");
            }

            return result;

        } catch (RestClientException ex) {

            log.error("Failed to call AI service at {}: {}", url, ex.getMessage());

            throw new AiServiceException("Unable to reach AI prediction service", ex);
        }
    }
}