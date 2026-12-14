## title

Välj en optokopplare

## summary

En optokopplare för över en signal med ljus, så det finns ingen kabel mellan de två sidorna.

## complete

Knappen tände en pytteliten lysdiod inuti chippet. Dess ljus slog på en transistor på andra sidan, som tände din lysdiod. TLP521, LTV817, 4N25 och 4N35 gör alla detta. 4N25 och 4N35 har sex pins, så kontrollera var utgångspinsen sitter.

## step:add-chip

En **tryckknapp** och ett 1 kΩ-motstånd är klara på ingångssidan. Lägg till ett **optokopplare**-chip över det mittersta gapet, bredvid dem. Vilket som helst går bra: en TLP521, en LTV817, en 4N25 eller en 4N35.

## step:add-led

Lägg till ett 1 kΩ **motstånd** och en grön **lysdiod** från +-sidan till chippets utgång. Tryck på **Kör** och håll ned knappen med **Tryck och håll**. Lysdioden tänds.

## hint:needs-chip

Dra optokopplare-chippet från lådan **Delar** till det mittersta gapet.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:needs-led

Dra en lysdiod från lådan **Delar**.

## hint:led-off-when-pressed

Lysdioden är släckt. Håll ned knappen och kontrollera att lysdiodens korta ben är kopplat till chippets utgångspin.

## deeper:isolation

De två sidorna av en optokopplare är **isolerade**: bara ljus korsar gapet. Det hindrar en bullrig eller högspänd sida från att skada en känslig. 4N35 släpper igenom mer ström än 4N25, vid samma ingångsström.
