# Tillgänglighetsredogörelse

_Senast granskad: december 2026_

## Överensstämmelse

Sparkbench är byggt för att uppfylla **Web Content Accessibility Guidelines (WCAG) 2.2 på nivå AA**.

## Vad vi har gjort

- **Tangentbordsåtkomst**: varje kontroll, meny och dialogruta fungerar enbart med tangentbord, med en tydlig fokusram som aldrig döljs bakom annat innehåll. En länk ”Hoppa till arbetsbänken” inleder varje sida.
- **3D-arbetsbänken**: du kan placera, markera, flytta och koppla komponenter med tangentbordet, och kretsens delar listas bredvid arbetsbänken, så ingenting beror på en mus eller på att dra. En kopplingsschemavy visar samma krets i 2D.
- **Skärmläsare**: varje sida har en egen titel, en huvudrubrik och namngivna landmärken; varje kontroll har ett namn, och ändringar som simuleringsresultat, fel och sparat arbete meddelas när de sker.
- **Färg och kontrast**: text har minst 4,5:1 kontrast mot bakgrunden, och kontroller, ikoner och fokusramar minst 3:1, i både ljusa och mörka teman. Ingenting visas enbart med färg.
- **Teman**: Sparkbench följer enhetens ljusa eller mörka inställning och respekterar Windows kontrastteman.
- **Rörelse**: animationer är korta och stängs av när enheten ber om minskad rörelse.
- **Zoom och omflöde**: sidor flödar om på smala skärmar och vid zoom till 400 %, och textavstånd kan ändras utan att innehåll går förlorat.
- **Måls storlek**: varje kontroll är minst 24 gånger 24 pixlar, och minst 44 gånger 44 på pekskärmar.
- **Språk**: sidans språk anges för skärmläsare och följer ditt val av engelska, tyska, franska, spanska, portugisiska (Brasilien), italienska, nederländska, polska, turkiska, indonesiska, svenska, danska, norska (bokmål) eller walesiska.
- **Automatisk kontroll**: varje avsnitt och dialogruta kontrolleras med tillgänglighetsmotorn axe-core, mot WCAG 2.2 A och AA, i ljust och mörkt, av end-to-end-testerna, och tangentbordsanvändning kontrolleras i en riktig webbläsare.

## Kända begränsningar

- 3D-arbetsbänken kräver en webbläsare med WebGPU eller WebGL 2. Utan det meddelar arbetsbänken detta, och lektionerna, quizen och biblioteket fungerar fortfarande.
- Själva 3D-scenen är en bild för skärmläsare: vad den innehåller läses i stället från komponentlistan, egenskapspanelen och kopplingsschemat.

## Återkoppling

Om något är svårt att använda, [öppna ett ärende på GitHub](https://github.com/adrianeyre/sparkbench/issues) och beskriv vad du försökte göra, och med vilken webbläsare och vilket hjälpmedel. Vi strävar efter att svara inom 5 arbetsdagar.
