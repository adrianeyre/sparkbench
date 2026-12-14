<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ett **kort i D1 mini-stil** är ett litet ESP8266-wifikort, ungefär lika stort som ett frimärke. Wifichipet och dess flashminne sitter under en metallkåpa direkt på kortet. Det går på 3,3 V, med stift D0 till D8, en analog ingång (A0) och 5 V- och 3,3 V-stift för resten av din Krets.

Dess blå lysdiod sitter på D4 och lyser när det stiftet är LÅG. Du programmerar det i C eller MicroPython. För att spara batteri kan det gå in i djupsömn, men det vaknar bara igen om du kopplar D0 till RST: när sömnen tar slut ger D0 en LÅG puls och startar om kortet.

Använd det för wifisensorer som vaknar, skickar ett värde och somnar igen. I Sparkbench är nätverket ett låtsasnätverk inne i din webbläsare.
