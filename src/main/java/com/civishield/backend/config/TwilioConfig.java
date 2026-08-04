package com.civishield.backend.config;

import com.twilio.http.TwilioRestClient;
import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class TwilioConfig {

    @Bean
    @ConditionalOnExpression("'${app.twilio.enabled:false}' == 'true' && '${app.twilio.account-sid:}' != '' && '${app.twilio.auth-token:}' != ''")
    public TwilioRestClient twilioRestClient(AppProperties appProperties) {
        AppProperties.Twilio twilio = appProperties.getTwilio();
        return new TwilioRestClient.Builder(twilio.getAccountSid(), twilio.getAuthToken()).build();
    }
}
