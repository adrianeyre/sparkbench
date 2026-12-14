## title

Vælg en piezoskive

## summary

En piezoskive skal bruge næsten ingen strøm. En 555-timer kan drive en piezo-diskant eller en stor piezoskive uden nogen transistor overhovedet.

## complete

Begge skiver giver lyd fra timerens udgang. En piezoskive er en krystal, der bøjer, når spændingen ændrer sig, så den bruger næsten ingen strøm. Den store skive har mere krystal og giver en dybere, højere tone end diskanten.

## step:add-piezo

555-timeren er klar. Sæt en **piezoskive** fra timerens udgang (ben 3) til −-skinnen. En **piezo-diskant** er en god start. Tryk på **Kør**.

## step:add-second

Sæt en **stor piezoskive** ved siden af den første, med benene i de samme to kolonner. Begge skiver deler timerens signal. Tryk på **Kør**.

## hint:needs-piezo

Træk en **piezoskive**, f.eks. en piezo-diskant, fra skuffen **Dele**.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:piezo-not-on-output

Skivens +-ben skal dele kolonne med timerens ben 3.

## hint:piezo-not-to-minus

Skivens −-ben skal gå til −-skinnen.

## hint:keep-running

Lad kredsløbet køre lidt længere.

## hint:no-sound

Skiven får aldrig en høj spænding. Tjek, at den sidder på ben 3.

## hint:stuck-on

Skivens spænding falder aldrig. Tjek timerens kondensator.

## hint:needs-second

Træk en anden **piezoskive** fra skuffen **Dele**.

## hint:discs-not-parallel

De to skiver skal dele de samme to kolonner.

## hint:second-not-to-minus

Den anden skives −-ben skal også nå −-skinnen.

## deeper:a-tiny-capacitor

En piezoskive opfører sig som en lille kondensator, der også bøjer. Den store skive har ca. 60 nF og diskanten mindre. 555'eren oplader og aflader den kapacitet, så der kun løber en lille strøm. Derfor skal der ingen transistor til.
