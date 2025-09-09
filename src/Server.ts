import express, { NextFunction, Request, Response } from "express";
import {
    SECRET_KEY,
    SERVER_HOST,
    SERVER_PORT,
    BYOS_ENABLED,
    REFRESH_RATE_SECONDS,
    SCREEN_URL, IS_TEST_ENV
} from "Config.js";
import { buildScreen, checkImageUrl, getScreenHash } from "Screen/Screen.js";
import { BYOSRoutes } from "BYOS/BYOSRoutes.js";
import { ROUTE_IMAGE, ROUTE_PLUGIN_REDIRECT, ROUTE_SONOS_UPDATE } from "Routes.js";
import { initPuppeteer } from "./Screen/RenderHTML.js";
import { updateSonosData } from "./Data/SonosData.js";

export const app = express();
app.use(express.json());

if (BYOS_ENABLED) {
    app.use('/api', BYOSRoutes);
}

app.get('/', (_, res: Response) => {
    res.send();
})

function isSecretKeyValid(req: Request, res: Response) {
    if (req.query['secret_key'] !== SECRET_KEY) {
        res.setHeader('Content-Type', 'application/json');
        res.status(401).json('Wrong or missing secret_key');
        return false;
    }
    return true;
}

app.get(ROUTE_PLUGIN_REDIRECT, async (req: Request, res: Response) => {
    if (!isSecretKeyValid(req, res)) {
        return;
    }
    res.setHeader('Content-Type', 'application/json');
    res.json({
        filename: 'custom-screen-' + await getScreenHash(), // screen wouldn't update if data is not changed
        url: SCREEN_URL,
        refresh_rate: REFRESH_RATE_SECONDS,
    });
});

app.get(ROUTE_IMAGE, async (req: Request, res: Response) => {
    if (!isSecretKeyValid(req, res)) {
        return;
    }
    const image1bit = await buildScreen();
    res.setHeader('Content-Type', 'image/png');
    res.send(image1bit);
})

// Endpoint per ricevere aggiornamenti Sonos da Home Assistant
app.post(ROUTE_SONOS_UPDATE, (req: Request, res: Response) => {
    const timestamp = new Date().toISOString();
    const clientIP = req.ip || req.connection.remoteAddress || 'unknown';
    
    console.log('='.repeat(50));
    console.log(`[${timestamp}] 🎵 SONOS POST ricevuta`);
    console.log(`IP client: ${clientIP}`);
    console.log(`Headers:`, JSON.stringify(req.headers, null, 2));
    console.log(`Body completo:`, JSON.stringify(req.body, null, 2));
    
    try {
        const { merge_variables } = req.body;
        if (!merge_variables) {
            console.log('❌ ERRORE: Missing merge_variables in request body');
            return res.status(400).json({ error: 'Missing merge_variables in request body' });
        }

        const { title, artist, album, state } = merge_variables;
        
        console.log('📊 Dati estratti:');
        console.log(`  - Titolo: "${title}"`);
        console.log(`  - Artista: "${artist}"`);
        console.log(`  - Album: "${album}"`);
        console.log(`  - Stato: "${state}"`);
        
        // Aggiorna i dati Sonos
        updateSonosData({
            title: title || '',
            artist: artist || '',
            album: album || '',
            state: state || 'off'
        });

        console.log('✅ Dati Sonos aggiornati con successo!');
        console.log('='.repeat(50));
        
        res.json({ 
            success: true, 
            message: 'Dati Sonos aggiornati con successo',
            timestamp: timestamp,
            received_data: { title, artist, album, state }
        });
    } catch (error) {
        console.log('❌ ERRORE nell\'elaborazione:');
        console.error(error);
        console.log('='.repeat(50));
        res.status(500).json({ error: 'Errore interno del server' });
    }
})

app.use((req: Request, res: Response) => {
    console.log(`[404] ${req.method} ${req.url}`);
    res.status(404).json({ error: 'Not Found', message: 'The requested path could not be found: ' + req.url });
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Internal Server Error', message: 'Something went wrong!' });
});

if (!IS_TEST_ENV) {
    app.listen(SERVER_PORT, SERVER_HOST, async (error) => {
        if (error) {
            throw error;
        } else {
            await initPuppeteer();
            console.log(`Server started. Check it http://127.0.0.1:${SERVER_PORT + ROUTE_IMAGE}?secret_key=... OR ${SCREEN_URL}`);
            console.log(`🎵 Endpoint Sonos attivo su: http://127.0.0.1:${SERVER_PORT}${ROUTE_SONOS_UPDATE}`);
            console.log(`🔗 Per Home Assistant usa: http://192.168.0.101:${SERVER_PORT}${ROUTE_SONOS_UPDATE}`);
            checkImageUrl(SCREEN_URL);
        }
    })
}