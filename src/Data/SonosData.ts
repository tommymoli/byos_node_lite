import { SonosData } from "./HomeassistantModels.js";

// Variabile globale per memorizzare i dati Sonos correnti
let currentSonosData: SonosData | null = null;

/**
 * Aggiorna i dati Sonos correnti
 */
export function updateSonosData(data: Omit<SonosData, 'timestamp'>): void {
    const previousData = currentSonosData ? { ...currentSonosData } : null;
    
    currentSonosData = {
        ...data,
        timestamp: new Date()
    };
    
    console.log('🔄 AGGIORNAMENTO DATI SONOS:');
    if (previousData) {
        console.log('  Dati precedenti:', {
            title: previousData.title,
            artist: previousData.artist,
            state: previousData.state,
            timestamp: previousData.timestamp?.toISOString()
        });
    } else {
        console.log('  Nessun dato precedente (prima volta)');
    }
    
    console.log('  Nuovi dati:', {
        title: currentSonosData.title,
        artist: currentSonosData.artist,
        album: currentSonosData.album,
        state: currentSonosData.state,
        timestamp: currentSonosData.timestamp?.toISOString()
    });
    
    // Controlla se i dati sono cambiati significativamente
    const hasChanged = !previousData || 
        previousData.title !== currentSonosData.title ||
        previousData.artist !== currentSonosData.artist ||
        previousData.state !== currentSonosData.state;
    
    console.log(`  Dati cambiati: ${hasChanged ? '✅ SÌ' : '❌ NO'}`);
}

/**
 * Ottiene i dati Sonos correnti
 */
export function getCurrentSonosData(): SonosData | null {
    return currentSonosData;
}

/**
 * Verifica se i dati Sonos sono validi e recenti (entro 5 minuti)
 */
export function isValidSonosData(): boolean {
    if (!currentSonosData?.timestamp) {
        return false;
    }
    
    const now = new Date();
    const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);
    
    return currentSonosData.timestamp > fiveMinutesAgo && 
           currentSonosData.state !== 'off' && 
           currentSonosData.state !== 'idle' &&
           currentSonosData.title.length > 0;
}

/**
 * Pulisce i dati Sonos se sono troppo vecchi
 */
export function cleanupOldSonosData(): void {
    if (currentSonosData?.timestamp) {
        const now = new Date();
        const tenMinutesAgo = new Date(now.getTime() - 10 * 60 * 1000);
        
        if (currentSonosData.timestamp < tenMinutesAgo) {
            console.log('Pulizia dati Sonos obsoleti');
            currentSonosData = null;
        }
    }
}
