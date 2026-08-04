package com.civishield.backend.ai;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiPredictionRequest {

    private Double Pressure;
    private Double Flow_Rate;
    private Double Temperature;
    private Double Vibration;
    private Double RPM;
    private Integer Operational_Hours;
    private Double Latitude;
    private Double Longitude;
}