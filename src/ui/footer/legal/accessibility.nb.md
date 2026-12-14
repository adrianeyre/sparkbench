# Tilgjengelighetserklæring

_Sist gjennomgått: desember 2026_

## Samsvarsstatus

Sparkbench er bygget for å oppfylle **Web Content Accessibility Guidelines (WCAG) 2.2 på nivå AA**.

## Hva vi har gjort

- **Tastaturtilgang**: alle kontroller, menyer og dialoger fungerer kun med tastatur, med en tydelig fokusramme som aldri skjules bak annet innhold. En «Hopp til benken»-lenke åpner hver side.
- **3D-benken**: du kan plassere, velge, flytte og koble komponenter fra tastaturet, og kretsens deler er listet ved siden av benken, så ingenting er avhengig av en mus eller av å dra. En koblingsskjemavisning viser den samme kretsen i 2D.
- **Skjermlesere**: hver side har sin egen tittel, én hovedoverskrift og merkede landemerker; hver kontroll har et navn, og endringer som simuleringsresultater, feil og lagret arbeid leses opp etter hvert som de skjer.
- **Farger og kontrast**: tekst har minst 4,5:1 kontrast mot bakgrunnen, og kontroller, ikoner og fokusrammer minst 3:1, i både lyse og mørke temaer. Ingenting vises kun med farge.
- **Temaer**: Sparkbench følger enhetens lyse eller mørke innstilling, og respekterer Windows kontrasttemaer.
- **Bevegelse**: animasjoner er korte, og slås av når enheten ber om redusert bevegelse.
- **Zoom og tilpasning**: sidene tilpasser seg smale skjermer og zoom opp til 400 %, og tekstavstanden kan endres uten at innhold går tapt.
- **Målstørrelser**: hver kontroll er minst 24 × 24 piksler, og minst 44 × 44 på berøringsskjermer.
- **Språk**: sidens språk er satt for skjermlesere, og følger valget ditt mellom engelsk, tysk, fransk, spansk, portugisisk (Brasil), italiensk, nederlandsk, polsk, tyrkisk, indonesisk, svensk, dansk, norsk (bokmål) og walisisk.
- **Kontrollert automatisk**: hver seksjon og dialog kontrolleres med tilgjengelighetsmotoren axe-core, mot WCAG 2.2 A og AA, i lyst og mørkt, av ende-til-ende-testene, og tastaturbruk kontrolleres i en ekte nettleser.

## Kjente begrensninger

- 3D-benken trenger en nettleser med WebGPU eller WebGL 2. Uten det sier benken fra om det, og leksjonene, quizene og biblioteket fungerer fortsatt.
- Selve 3D-scenen er et bilde for skjermlesere: hva som er i den, leses i stedet fra komponentlisten, egenskapspanelet og koblingsskjemaet.

## Tilbakemelding

Hvis noe er vanskelig å bruke, [opprett en sak på GitHub](https://github.com/adrianeyre/sparkbench/issues) og fortell hva du prøvde å gjøre, og med hvilken nettleser og hvilken hjelpeteknologi. Vi tilstreber å svare innen 5 arbeidsdager.
