# Dichiarazione di accessibilità

_Ultima verifica: dicembre 2026_

## Stato di conformità

Sparkbench è progettato per rispettare le **Web Content Accessibility Guidelines (WCAG) 2.2 al livello AA**.

## Cosa abbiamo fatto

- **Accesso da tastiera**: ogni controllo, menu e finestra di dialogo funziona con la sola tastiera, con un contorno del focus ben visibile che non è mai nascosto dietro altri contenuti. Un link «Vai al Banco» apre ogni pagina.
- **Il Banco 3D**: puoi posizionare, selezionare, spostare e collegare i componenti con la tastiera, e le parti del circuito sono elencate accanto al Banco, quindi nulla dipende dal mouse o dal trascinamento. Una vista schema mostra lo stesso circuito in 2D.
- **Screen reader**: ogni pagina ha un proprio titolo, un solo titolo principale e regioni con nome; ogni controllo ha un nome, e cambiamenti come i risultati della simulazione, gli errori e il lavoro salvato vengono annunciati nel momento in cui avvengono.
- **Colore e contrasto**: il testo ha un contrasto di almeno 4,5:1 con lo sfondo, e i controlli, le icone e i contorni del focus di almeno 3:1, sia nel tema chiaro sia in quello scuro. Nessuna informazione è trasmessa dal solo colore.
- **Temi**: Sparkbench segue l’impostazione chiara o scura del tuo dispositivo e rispetta i temi a contrasto elevato di Windows.
- **Movimento**: le animazioni sono brevi e vengono disattivate quando il tuo dispositivo chiede di ridurre il movimento.
- **Zoom e riadattamento**: le pagine si riadattano sugli schermi stretti e con lo zoom al 400%, e la spaziatura del testo può essere modificata senza perdere contenuti.
- **Dimensione dei bersagli**: ogni controllo misura almeno 24 × 24 pixel, e almeno 44 × 44 sugli schermi tattili.
- **Lingue**: la lingua della pagina è indicata agli screen reader e segue la tua scelta tra inglese, tedesco, francese, spagnolo, portoghese (Brasile), italiano, olandese, polacco, turco, indonesiano, svedese, danese, norvegese (bokmål) e gallese.
- **Verifiche automatiche**: ogni sezione e ogni finestra di dialogo viene verificata con il motore di accessibilità axe-core, secondo le WCAG 2.2 A e AA, in tema chiaro e scuro, dai test end-to-end, e l’uso da tastiera viene verificato in un vero browser.

## Limitazioni note

- Il Banco 3D richiede un browser con WebGPU o WebGL 2. Senza di essi, il Banco lo segnala, e le lezioni, i quiz e la libreria funzionano comunque.
- La scena 3D in sé è un’immagine per gli screen reader: ciò che contiene viene letto invece dall’elenco dei componenti, dal pannello delle proprietà e dallo schema.

## Feedback

Se qualcosa è difficile da usare, [apri una issue su GitHub](https://github.com/adrianeyre/sparkbench/issues) indicando cosa stavi cercando di fare, con quale browser e quale tecnologia assistiva. Puntiamo a rispondere entro 5 giorni lavorativi.
