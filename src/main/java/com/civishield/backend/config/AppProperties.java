package com.civishield.backend.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Data
@Component
@ConfigurationProperties(prefix = "app")
public class AppProperties {

    private String frontendUrl;

    private Jwt jwt = new Jwt();

    private AiService aiService = new AiService();

    private Cors cors = new Cors();

    private LeakDetection leakDetection = new LeakDetection();

    private Twilio twilio = new Twilio();

    @Data
    public static class Jwt {
        private String secret;
        private long accessTokenExpirationMs;
        private long refreshTokenExpirationMs;
        private String issuer;
    }

    @Data
    public static class AiService {
        private boolean enabled;
        private String baseUrl;
        private String predictEndpoint;
        private long timeoutMs;
    }

    @Data
    public static class Cors {
        private List<String> allowedOrigins = new ArrayList<>();
    }

    @Data
    public static class LeakDetection {
        private double leakScoreThreshold = 0.61;
        private double criticalThreshold = 0.81;
        private double safeMaxRisk = 30.0;
        private double checkMaxRisk = 60.0;
        private double warningMaxRisk = 80.0;
        private double flowCheckDeviationPercent = 20.0;
        private double flowWarningDeviationPercent = 30.0;
        private double flowCriticalDeviationPercent = 50.0;
        private double piezoSafeMax = 20.0;
        private double piezoCheckMax = 50.0;
        private double piezoWarningMax = 80.0;
        private double piezoRawMax = 1024.0;
        private double soundPulseRatio = 0.10;
        private double soundFrequentRatio = 0.40;
        private double soundContinuousRatio = 0.80;
        private int soundSampleSize = 10;
        private double vibrationSafeMax = 0.20;
        private double vibrationCheckMax = 0.50;
        private double vibrationWarningMax = 1.00;
    }

    @Data
    public static class Twilio {
        private boolean enabled = false;
        private String accountSid;
        private String authToken;
        private String fromNumber;
        private String toNumber;
        private String defaultCountryCode = "+91";
    }
}
