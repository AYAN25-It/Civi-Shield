package com.civishield.backend.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

/**
 * Stores the AI prediction result for a water leakage detection request.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "predictions")
public class Prediction {

    @Id
    private String id;

    @Indexed
    private String nodeId;

    private String sensorDataId;

    /**
     * 0 = No Leak
     * 1 = Leak
     */
    private Integer prediction;

    private String predictionLabel;

    /**
     * Probability returned by the AI model (0.0 - 1.0)
     */
    private Double probability;

    private Double riskScore;

    private Double confidence;

    private String systemState;

    private String source;

    private String fallbackReason;

    /**
     * Time when the prediction was generated.
     */
    private Instant timestamp;
}
