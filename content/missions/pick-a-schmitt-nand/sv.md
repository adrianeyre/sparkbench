## title

Välj en Schmitt-NAND

## summary

En Schmitt-NAND-blinkare som bara går medan dess strömbrytare är på.

## complete

Strömbrytaren är grindens enable. När den är på fungerar NAND-grinden som en inverterare och blinkaren går. När den är av förblir utgången hög och lysdioden förblir mörk. Både 74HC132 och CD4093 fungerar så här.

## step:add-chip

En **vippbrytare** och dess motstånd på 10 kΩ är klara. Lägg till ett **Schmitt-NAND-grind**-chip tvärs över mittgapet, vid strömbrytaren. Vilket som helst duger: en 74HC132 eller en CD4093.

## step:add-timing

Lägg till ett **motstånd** på 47 kΩ från grindens utgång till dess andra ingång. Lägg till en **kondensator** på 10 µF från den ingången till −-sidan, med +-benet på ingången. Lägg till en blå **lysdiod** och ett **motstånd** på 330 Ω från +-sidan till utgången. Markera strömbrytaren och kryssa i **Slå på**. Tryck på **Kör**.

## hint:needs-gate

Dra Schmitt-NAND-chippet från lådan **Delar** till mittgapet.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:needs-resistor

Dra motstånden från lådan **Delar**.

## hint:needs-capacitor

Dra en kondensator från lådan **Delar**.

## hint:needs-led

Dra en lysdiod från lådan **Delar**.

## hint:keep-running

Låt den gå ett par sekunder så att du kan se den blinka.

## hint:never-on

Lysdioden har inte tänts. Är **Slå på** ikryssat, och vetter lysdioden åt rätt håll?

## hint:never-off

Lysdioden förblir tänd. Kontrollera att motståndet och kondensatorn är inställda på 47 kΩ och 10 µF.

## deeper:enable

En NAND-grind med den ena ingången hållen hög fungerar som en NOT-grind. När den ingången är låg sitter utgången fast på hög. Så den andra ingången är en **enable**: den låter klockan gå, eller stoppar den.
