# Guida all'Integrazione Sonos TRMNL

Questa guida spiega come utilizzare la nuova funzionalità Sonos integrata nel display TRMNL.

## Funzionalità Implementate

### 1. Endpoint API
- **URL**: `POST /api/custom_plugins/sonos-studio`
- **Scopo**: Riceve aggiornamenti sui dati di riproduzione Sonos da Home Assistant
- **Formato dati**: JSON con `merge_variables` contenente title, artist, album, state

### 2. Componente Visualizzazione
- Mostra le informazioni sulla canzone corrente
- Icone per lo stato di riproduzione (▶️ playing, ⏸️ paused, ⏹️ idle, 🔇 off)
- Tronca automaticamente testi troppo lunghi
- Design responsive che si adatta al layout esistente

### 3. Gestione Dati
- Cache automatica dei dati ricevuti con timestamp
- Pulizia automatica dei dati obsoleti (>10 minuti)
- Validazione dei dati (mostrati solo se recenti e validi)

## Come Testare

### 1. Avviare il Server
```bash
npm run watch
```

### 2. Testare l'Endpoint
```bash
node test-sonos-endpoint.js
```

### 3. Testare con Home Assistant
Se hai configurato Home Assistant correttamente, l'automazione invierà automaticamente i dati quando:
- Cambia la canzone
- Cambia lo stato del media player (play/pause/stop)

## Struttura dei Dati

### Dati Ricevuti da Home Assistant
```json
{
  "merge_variables": {
    "title": "Nome della canzone",
    "artist": "Nome dell'artista", 
    "album": "Nome dell'album",
    "state": "playing" // playing, paused, idle, off
  }
}
```

### Dati Interni (con timestamp)
```typescript
interface SonosData {
    title: string;
    artist: string;
    album: string;
    state: 'playing' | 'paused' | 'idle' | 'off';
    timestamp?: Date;
}
```

## File Modificati/Aggiunti

### Nuovi File
- `src/Data/SonosData.ts` - Gestione dei dati Sonos
- `src/Template/JSX/SonosView.tsx` - Componente di visualizzazione
- `docs/home-assistant-sonos-config.md` - Configurazione Home Assistant

### File Modificati
- `src/Routes.ts` - Aggiunta nuova route
- `src/Server.ts` - Endpoint POST per Sonos
- `src/Data/PrepareData.ts` - Integrazione dati Sonos
- `src/Data/HomeassistantModels.ts` - Modelli TypeScript
- `src/Template/JSX/App.tsx` - Integrazione componente

## Logica di Visualizzazione

Il componente Sonos viene mostrato solo quando:
1. Ci sono dati validi (ricevuti negli ultimi 5 minuti)
2. Lo stato non è 'off' o 'idle'  
3. C'è almeno un titolo della canzone

## Troubleshooting

### Il componente non appare
- Verifica che Home Assistant stia inviando i dati
- Controlla i log del server per errori
- Assicurati che lo stato del media player sia 'playing' o 'paused'

### Dati non aggiornati
- I dati vengono puliti automaticamente dopo 10 minuti
- L'automazione di Home Assistant dovrebbe inviare aggiornamenti automatici
- Verifica la configurazione dell'automazione

### Errori nell'endpoint
- Controlla che il formato JSON sia corretto
- Verifica che `merge_variables` sia presente nel payload
- Controlla i log del server per dettagli specifici
