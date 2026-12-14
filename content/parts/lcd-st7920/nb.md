<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **grafisk LCD** viser 128 ganger 64 mørke piksler på et lyst, bakbelyst panel. ST7920-kontrolleren kan snakke over åtte parallelle dataledninger, eller serielt over bare tre.

For seriell modus kobler du **PSB** til 0 V. Da blir **RS** brikkevalg (høy for å lytte), **R/W** fører dataene, og **E** er klokken. Hvis PSB står åpen, holder kortets pull-up skjermen i parallell modus, og den overser de serielle ledningene.

Gi den strøm fra 5 V på VDD og VSS, og tenn bakgrunnslyset fra BLA (+) og BLK (−). U8g2-biblioteket tegner inn i et bilde i minnet og sender så alt på én gang.

Den brukes til menyer, grafer og stor tekst som er lett å lese.
