<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**IRF9540** är en P-kanals MOSFET. Den fungerar tvärtom mot en N-kanals. Den slår på när gaten dras en bra bit under sourcen. Så den kopplar +-sidan av en last, vilket kallas för högsidesbrytning.

Den sitter i en TO-220-kapsel med en metallflik. Med texten mot dig och benen nedåt är benen gate, drain och source. Metallfliken är kopplad till drain.

Koppla sourcen till + och lasten från drain till jord. Ett motstånd från gaten till sourcen håller den avslagen. Dra gaten ungefär 10 V lägre för att slå på den.

Ett Ben på kortet klarar inte det själv när matningen är högre än kortets egen spänning. Använd en liten N-kanals MOSFET eller en NPN-transistor för att dra ner gaten.
