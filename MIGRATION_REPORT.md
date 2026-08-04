# CIVI-SHIELD Backend Migration Report

## Migration Summary

The backend has been migrated from gas leakage detection to smart water leakage detection. Existing backend classes were refactored in place; no duplicate water-specific replacement classes were created.

## Water Sensor Model

The active sensor model now uses:

- `flowRate`
- `pressure`
- `soundLevel`
- `piezo`
- `vibration`
- `operationalHours`
- `latitude`
- `longitude`
- `leakScore`
- `leakStatus`
- `timestamp`

Removed gas-era fields from the backend API/model flow:

- `mq2`
- `tgs2602`
- `gas`
- `acoustic`
- `flame`
- gas leak/count/probability wording
- `leakProbability`
- `classification`
- `confidence`

## AI Integration

FastAPI target:

- Base URL: `http://127.0.0.1:8000`
- Endpoint: `POST /predict`

AI request fields:

- `Pressure`
- `Flow_Rate`
- `Temperature`
- `Vibration`
- `RPM`
- `Operational_Hours`
- `Latitude`
- `Longitude`

AI response fields:

- `prediction`
- `probability`

## Modified Files

- `pom.xml`
- `README.md`
- `src/main/java/com/civishield/backend/CiviShieldApplication.java`
- `src/main/java/com/civishield/backend/config/SwaggerConfig.java`
- `src/main/java/com/civishield/backend/dto/request/IotPayloadRequest.java`
- `src/main/java/com/civishield/backend/dto/response/DashboardSummaryResponse.java`
- `src/main/java/com/civishield/backend/dto/response/PredictionResponse.java`
- `src/main/java/com/civishield/backend/dto/response/SensorDataResponse.java`
- `src/main/java/com/civishield/backend/iot/IotReceiverService.java`
- `src/main/java/com/civishield/backend/mapper/PredictionMapper.java`
- `src/main/java/com/civishield/backend/mapper/SensorDataMapper.java`
- `src/main/java/com/civishield/backend/model/enums/PipelineType.java`
- `src/main/java/com/civishield/backend/service/impl/DashboardServiceImpl.java`
- `src/main/java/com/civishield/backend/service/impl/LeakDetectionServiceImpl.java`

## Verified Target-Shaped Files

These existing files were already aligned with the target water/AI shape and were verified during migration:

- `src/main/java/com/civishield/backend/model/SensorData.java`
- `src/main/java/com/civishield/backend/dto/request/SensorDataRequest.java`
- `src/main/java/com/civishield/backend/model/Prediction.java`
- `src/main/java/com/civishield/backend/ai/AiPredictionRequest.java`
- `src/main/java/com/civishield/backend/ai/AiPredictionResult.java`
- `src/main/resources/application.yml`

## Verification

Command executed successfully:

```bash
mvn clean install
```

Result:

```text
BUILD SUCCESS
```
