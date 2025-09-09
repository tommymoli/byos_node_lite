# Configurazione Home Assistant per Sonos TRMNL

Questa configurazione permette di inviare automaticamente le informazioni sulla riproduzione musicale delle casse Sonos al display TRMNL.

## Configurazione REST Command

Aggiungi questa configurazione al file `configuration.yaml`:

```yaml
# configuration.yaml
rest_command:
  trmnl_sonos_local:
    url: "http://192.168.0.101:3000/api/custom_plugins/sonos-studio"
    method: POST
    headers:
      Content-Type: "application/json"
    payload:
      merge_variables:
        title: "{{ state_attr('media_player.studio', 'media_title') | default('') }}"
        artist: "{{ state_attr('media_player.studio', 'media_artist') | default('') }}"
        album: "{{ state_attr('media_player.studio', 'media_album_name') | default('') }}"
        state: "{{ states('media_player.studio') }}"
```

## Automazione

Aggiungi questa automazione al file `automation.yaml`:

```yaml
# automation.yaml
- alias: "TRMNL - Aggiorna Sonos Studio (Local Server)"
  trigger:
    - platform: state
      entity_id: media_player.studio
      attribute: media_title
    - platform: state
      entity_id: media_player.studio
      to: ["playing", "paused", "idle", "off"]
  action:
    - service: rest_command.trmnl_sonos_local
```

## Funzionamento

L'automazione si attiva quando:
1. Cambia il titolo della canzone (`media_title`)
2. Cambia lo stato del media player (playing, paused, idle, off)

I dati inviati includono:
- **title**: Titolo della canzone
- **artist**: Artista
- **album**: Nome dell'album
- **state**: Stato del media player (playing, paused, etc.)

Questi dati vengono inviati tramite POST all'endpoint `/api/custom_plugins/sonos-studio` del server TRMNL locale.
