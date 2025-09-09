import { SonosData } from "Data/HomeassistantModels.js";
import IconText from "./Widgets/IconText.js";

interface SonosViewProps {
    readonly sonos: SonosData;
}

function getStateIcon(state: SonosData['state']): string {
    switch (state) {
        case 'playing':
            return '▶️';
        case 'paused':
            return '⏸️';
        case 'idle':
            return '⏹️';
        default:
            return '🔇';
    }
}

function getStateText(state: SonosData['state']): string {
    switch (state) {
        case 'playing':
            return 'In riproduzione';
        case 'paused':
            return 'In pausa';
        case 'idle':
            return 'Inattivo';
        default:
            return 'Spento';
    }
}

function truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) {
        return text;
    }
    return text.substring(0, maxLength - 3) + '...';
}

export default function SonosView({ sonos }: SonosViewProps) {
    const stateIcon = getStateIcon(sonos.state);
    const stateText = getStateText(sonos.state);
    
    // Se non c'è un titolo o lo stato è off/idle, mostra solo lo stato
    if (!sonos.title || sonos.state === 'off' || sonos.state === 'idle') {
        return (
            <div className="sonos-view" style={{
                padding: '10px',
                backgroundColor: '#f5f5f5',
                borderRadius: '8px',
                minWidth: '200px',
            }}>
                <IconText icon={stateIcon} text={stateText} />
            </div>
        );
    }

    return (
        <div className="sonos-view" style={{
            padding: '12px',
            backgroundColor: '#f0f8ff',
            borderRadius: '8px',
            minWidth: '250px',
            maxWidth: '350px',
        }}>
            <div style={{
                display: 'flex',
                alignItems: 'center',
                marginBottom: '8px',
                fontSize: '14px',
                color: '#666',
            }}>
                <span style={{ marginRight: '6px' }}>{stateIcon}</span>
                <span>{stateText}</span>
            </div>
            
            <div style={{ marginBottom: '4px' }}>
                <div style={{
                    fontSize: '16px',
                    fontWeight: 'bold',
                    color: '#333',
                    lineHeight: '1.2',
                }}>
                    {truncateText(sonos.title, 30)}
                </div>
            </div>
            
            {sonos.artist && (
                <div style={{
                    fontSize: '14px',
                    color: '#666',
                    marginBottom: '2px',
                }}>
                    🎤 {truncateText(sonos.artist, 25)}
                </div>
            )}
            
            {sonos.album && (
                <div style={{
                    fontSize: '12px',
                    color: '#888',
                }}>
                    💿 {truncateText(sonos.album, 25)}
                </div>
            )}
        </div>
    );
}
