# Sistema di Feature Flags

Questo progetto utilizza un sistema di feature flags per abilitare/disabilitare funzionalità in modo pulito.

## Flag Disponibili

### ENABLE_WEATHER
- **Default**: `true`
- **Descrizione**: Abilita i dati meteo e le previsioni
- **Richiede**: `WEATHER_ENTITY_ID`

### ENABLE_OUTDOOR_TEMP  
- **Default**: `true`
- **Descrizione**: Abilita la visualizzazione della temperatura esterna
- **Richiede**: `OUTDOOR_TEMP_ENTITY_ID`

### ENABLE_GARBAGE_CALENDAR
- **Default**: `false` 
- **Descrizione**: Abilita il calendario della raccolta rifiuti
- **Richiede**: `GARBAGE_CAL_ENTITY_ID`

## Configurazione nel file .env.local

```bash
# Feature flags
ENABLE_WEATHER=true
ENABLE_OUTDOOR_TEMP=true  
ENABLE_GARBAGE_CALENDAR=false

# Entity IDs (richiesti solo se i flag corrispondenti sono true)
WEATHER_ENTITY_ID=weather.forecast_casa
OUTDOOR_TEMP_ENTITY_ID=sensor.casa_nostra_temperatura_esterna
GARBAGE_CAL_ENTITY_ID=calendar.rifiuti
```

## Comportamento

- Se un flag è `false` o l'entity ID non è configurato, quella sezione non verrà mostrata nell'interfaccia
- Gli errori di connessione a Home Assistant vengono gestiti con warning nei log invece di far crashare l'app
- Il sistema è fault-tolerant: se una funzionalità fallisce, le altre continuano a funzionare

## Esempi di Configurazione

### Solo Meteo (configurazione minima)
```bash
ENABLE_WEATHER=true
ENABLE_OUTDOOR_TEMP=false
ENABLE_GARBAGE_CALENDAR=false
WEATHER_ENTITY_ID=weather.forecast_casa
```

### Tutte le Funzionalità Abilitate
```bash
ENABLE_WEATHER=true
ENABLE_OUTDOOR_TEMP=true
ENABLE_GARBAGE_CALENDAR=true
WEATHER_ENTITY_ID=weather.forecast_casa
OUTDOOR_TEMP_ENTITY_ID=sensor.temperatura_esterna
GARBAGE_CAL_ENTITY_ID=calendar.raccolta_rifiuti
```
