package com.civishield.backend.ai;

import com.fasterxml.jackson.annotation.JsonAlias;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiPredictionResult {

    @JsonAlias({"label", "predictionLabel"})
    private String prediction;

    private Double confidence;

    @JsonAlias({"risk_score", "risk"})
    private Double riskScore;

    /**
     * Legacy FastAPI response field retained for compatibility.
     */
    private Double probability;
}
