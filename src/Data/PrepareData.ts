import { 
    ENABLE_WEATHER, 
    ENABLE_OUTDOOR_TEMP, 
    ENABLE_GARBAGE_CALENDAR,
    GARBAGE_CAL_ENTITY_ID, 
    OUTDOOR_TEMP_ENTITY_ID, 
    TIMEZONE, 
    WEATHER_ENTITY_ID 
} from "Config.js";
import { getCalendar, getForecasts, getState } from "./HomeassistantClient.js";
import { Forecast, SensoreState, Weather, SonosData } from "./HomeassistantModels.js";
import { GarbageDates, getNextGarbageDates } from "./GarbageDates.js";
import { getCurrentSonosData, isValidSonosData, cleanupOldSonosData } from "./SonosData.js";

export type TemplateDataType = {
    time: string
    weather?: Weather
    forecastsHourly?: Forecast[]
    forecastsDaily?: Forecast[]
    outdoorTemperature?: string
    garbage?: GarbageDates
    sonos?: SonosData
}

export async function prepareData(): Promise<TemplateDataType> {
    const time = new Date().toLocaleTimeString(undefined, {
        timeZone: TIMEZONE,
        hour: 'numeric',
    });

    const result: TemplateDataType = { time };

    // Weather data (condizionale)
    if (ENABLE_WEATHER && WEATHER_ENTITY_ID) {
        try {
            console.log('Caricamento dati meteo...');
            const weather$ = getState<Weather>(WEATHER_ENTITY_ID);
            const forecastsHourly$ = getForecasts(WEATHER_ENTITY_ID, 'hourly');
            const forecastsDaily$ = getForecasts(WEATHER_ENTITY_ID, 'daily');
            
            result.weather = await weather$;
            result.forecastsHourly = await forecastsHourly$;
            result.forecastsDaily = await forecastsDaily$;
        } catch (error) {
            console.warn('Errore nel caricamento dati meteo:', error);
        }
    }

    // Outdoor temperature (condizionale)
    if (ENABLE_OUTDOOR_TEMP && OUTDOOR_TEMP_ENTITY_ID) {
        try {
            console.log('Caricamento temperatura esterna...');
            const outdoorTemperature$ = getState<SensoreState>(OUTDOOR_TEMP_ENTITY_ID);
            result.outdoorTemperature = (await outdoorTemperature$).state;
        } catch (error) {
            console.warn('Errore nel caricamento temperatura esterna:', error);
        }
    }

    // Garbage calendar (condizionale)
    if (ENABLE_GARBAGE_CALENDAR && GARBAGE_CAL_ENTITY_ID) {
        try {
            console.log('Caricamento calendario rifiuti...');
            const garbageCal$ = getCalendar(GARBAGE_CAL_ENTITY_ID, new Date(), new Date(new Date().setDate(new Date().getDate() + 30)));
            result.garbage = getNextGarbageDates(await garbageCal$);
        } catch (error) {
            console.warn('Errore nel caricamento calendario rifiuti:', error);
        }
    }

    // Dati Sonos
    try {
        console.log('🎵 Controllo dati Sonos per il display...');
        cleanupOldSonosData(); // Pulisce i dati obsoleti
        
        const currentSonos = getCurrentSonosData();
        if (currentSonos) {
            console.log('  Dati Sonos disponibili:', {
                title: currentSonos.title,
                artist: currentSonos.artist,
                state: currentSonos.state,
                age: currentSonos.timestamp ? 
                    `${Math.round((new Date().getTime() - currentSonos.timestamp.getTime()) / 1000)}s fa` : 
                    'sconosciuta'
            });
        } else {
            console.log('  Nessun dato Sonos memorizzato');
        }
        
        if (isValidSonosData()) {
            result.sonos = currentSonos!;
            console.log('  ✅ Dati Sonos INCLUSI nel display');
        } else {
            console.log('  ❌ Dati Sonos NON validi - non inclusi nel display');
            if (currentSonos) {
                const reasons = [];
                if (currentSonos.state === 'off' || currentSonos.state === 'idle') {
                    reasons.push(`stato: ${currentSonos.state}`);
                }
                if (!currentSonos.title || currentSonos.title.length === 0) {
                    reasons.push('titolo vuoto');
                }
                if (currentSonos.timestamp) {
                    const ageMinutes = (new Date().getTime() - currentSonos.timestamp.getTime()) / (1000 * 60);
                    if (ageMinutes > 5) {
                        reasons.push(`dati troppo vecchi (${Math.round(ageMinutes)} min)`);
                    }
                }
                console.log(`    Motivi: ${reasons.join(', ')}`);
            }
        }
    } catch (error) {
        console.warn('❌ Errore nel caricamento dati Sonos:', error);
    }

    return result;
}
