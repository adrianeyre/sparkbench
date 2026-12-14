## title

Regnbåge på en ring med 16 lysdioder

## summary

Förvandla en ring med 16 adresserbara lysdioder till en regnbåge som snurrar. En enda datakabel bestämmer färgen på varje lysdiod.

## complete

Regnbågen snurrar. Varje lysdiod skickar vidare datan till nästa, så en enda kabel når alla sexton. Vilken adresserbar lysdiod-del som helst fungerar likadant: det är bara antalet lysdioder som ändras.

## step:add-ring

Ett USB-nätaggregat matar 5 V till den röda skenan, och kortet tar sin ström därifrån. Kortet har ett **C**-program som gör en regnbåge. Markera kortet för att läsa det.

Lägg till **RGB-lysdiodring (16 lysdioder)**, med ett **330 Ω motstånd** från **D6** till dess **DIN**. Lägg till en **1000 µF kondensator** över skenorna. Koppla ringens **VCC** till **+** och **GND** till **−**.

## step:run-it

Tryck på **Kör**. Alla sexton lysdioder tänds, i alla regnbågens färger, och färgerna snurrar runt ringen.

## tip:run-it

Tryck på **Kör** och titta på ringen.

## hint:needs-ring

Dra en **RGB-lysdiodring (16 lysdioder)** från lådan **Delar**.

## hint:ring-not-powered

Ringen behöver **VCC** på den röda **+**-skenan och **GND** på den blå **−**-skenan.

## hint:needs-capacitor

Lägg till en **1000 µF kondensator** över skenorna: **+** till **+**, **−** till **−**.

## hint:ring-dark

Ringen förblir mörk. Kontrollera att **330 Ω motståndet** går från **D6** till **DIN**, inte till **DOUT**. Tryck sedan på **Kör**.

## deeper:hue

Programmet väljer en färg för varje lysdiod efter dess nyans, ett tal från 0 till 255 som går runt färghjulet. Lysdiod 0 får starttalet och varje nästa lysdiod får 16 mer. Varje varv flyttar sig starttalet lite, och regnbågen snurrar.
