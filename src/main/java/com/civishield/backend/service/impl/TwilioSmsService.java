package com.civishield.backend.service.impl;

import com.civishield.backend.config.AppProperties;
import com.civishield.backend.model.SensorData;
import com.civishield.backend.service.SmsService;
import com.twilio.http.TwilioRestClient;
import com.twilio.rest.api.v2010.account.Message;
import com.twilio.type.PhoneNumber;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.Instant;
import java.util.List;
import java.util.Locale;

@Slf4j
@Service
@RequiredArgsConstructor
public class TwilioSmsService implements SmsService {

    private final AppProperties appProperties;
    private final ObjectProvider<TwilioRestClient> twilioRestClientProvider;

    @Override
    public void sendCriticalLeakAlert(SensorData sensorData) {
        AppProperties.Twilio twilio = appProperties.getTwilio();
        if (!isConfigured(twilio)) {
            log.warn("Twilio SMS skipped: enable Twilio and set account SID, auth token, and from number");
            return;
        }

        TwilioRestClient client = twilioRestClientProvider.getIfAvailable();
        if (client == null) {
            log.warn("Twilio SMS skipped because the Twilio client is not available");
            return;
        }

        List<String> recipients = resolveRecipients(twilio);
        if (recipients.isEmpty()) {
            log.warn("Critical leak SMS skipped because app.twilio.to-number is not configured");
            return;
        }

        String body = buildCriticalLeakMessage(sensorData);
        for (String recipient : recipients) {
            try {
                Message message = Message.creator(
                        new PhoneNumber(recipient),
                        new PhoneNumber(twilio.getFromNumber()),
                        body
                ).create(client);

                log.info("Critical leak SMS sent to {} for node {} with Twilio SID {}",
                        maskPhone(recipient), sensorData.getNodeId(), message.getSid());
            } catch (Exception ex) {
                log.error("Failed to send critical leak SMS to {} for node {}",
                        maskPhone(recipient), sensorData.getNodeId(), ex);
            }
        }
    }

    private boolean isConfigured(AppProperties.Twilio twilio) {
        return twilio.isEnabled()
                && StringUtils.hasText(twilio.getAccountSid())
                && StringUtils.hasText(twilio.getAuthToken())
                && StringUtils.hasText(twilio.getFromNumber());
    }

    private List<String> resolveRecipients(AppProperties.Twilio twilio) {
        String configuredRecipient = normalizeRecipientPhone(twilio.getToNumber(), twilio.getDefaultCountryCode());
        return StringUtils.hasText(configuredRecipient) ? List.of(configuredRecipient) : List.of();
    }

    private String buildCriticalLeakMessage(SensorData sensorData) {
        return """
                \uD83D\uDEA8 CIVI-SHIELD ALERT

                Leak Detected!

                Node: %s
                Flow Rate: %s L/min
                Risk Score: %s
                Time: %s

                Immediate inspection is recommended.
                """.formatted(
                valueOrUnknown(sensorData.getNodeId()),
                decimal(sensorData.getFlowRate(), 2),
                decimal(sensorData.getRiskScore(), 1),
                timestamp(sensorData.getTimestamp())
        ).trim();
    }

    private String decimal(Double value, int places) {
        double safeValue = value != null ? value : 0.0;
        return String.format(Locale.US, "%." + places + "f", safeValue);
    }

    private String timestamp(Instant timestamp) {
        return (timestamp != null ? timestamp : Instant.now()).toString();
    }

    private String valueOrUnknown(String value) {
        return StringUtils.hasText(value) ? value : "UNKNOWN";
    }

    private String normalizeRecipientPhone(String phoneNumber, String defaultCountryCode) {
        if (!StringUtils.hasText(phoneNumber)) {
            return null;
        }

        String compact = phoneNumber.trim().replaceAll("[\\s().-]", "");
        if (compact.startsWith("+")) {
            return compact;
        }
        if (compact.startsWith("00") && compact.length() > 2) {
            return "+" + compact.substring(2);
        }

        String countryCode = StringUtils.hasText(defaultCountryCode) ? defaultCountryCode.trim() : "+91";
        if (!countryCode.startsWith("+")) {
            countryCode = "+" + countryCode;
        }

        if (compact.startsWith("0") && compact.length() > 10) {
            compact = compact.substring(1);
        }
        return countryCode + compact;
    }

    private String maskPhone(String phoneNumber) {
        if (!StringUtils.hasText(phoneNumber) || phoneNumber.length() <= 4) {
            return "****";
        }
        return "****" + phoneNumber.substring(phoneNumber.length() - 4);
    }
}
