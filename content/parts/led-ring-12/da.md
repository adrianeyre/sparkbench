<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Denne **RGB-LED-ring** har 12 farve-LED'er i en cirkel. Hver LED har en lille chip indeni (WS2812B-stil), så du kan give hver LED sin egen farve.

Boardet sender alle farverne ned ad én dataledning til DIN. Hver LED beholder sin egen farve og sender resten videre gennem DOUT, så ringe og strips kan kædes sammen.

Hver LED trækker op til 60 mA ved fuld hvid. En lille modstand (300 til 500 Ω) i dataledningen og en stor kondensator over forsyningen hjælper den med at køre stabilt. Den kører på 5 V.
