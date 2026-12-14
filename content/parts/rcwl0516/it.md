<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**RCWL-0516** è un sensore di movimento radar a microonde. Invia un debole segnale radio a circa 3 GHz e ascolta il minuscolo cambio di frequenza causato da una persona in movimento. Vede attraverso muri sottili, plastica e legno, quindi si può nascondere dentro una scatola.

Sta su una lunga scheda verde con cinque pin: 3V3, GND, OUT, VIN e CDS. Alimentalo da VIN con 4-28 V; il pin 3V3 fornisce i 3,3 V della scheda stessa per un carico piccolo. OUT va alto, a 3,3 V, quando vede movimento, e resta alto per circa 2 s dopo che il movimento si ferma. Porta CDS in basso per spegnere il rilevamento, come fa di giorno un sensore di luce montato lì.

Arriva a circa 7 m e non sa dire quanto sia lontano il movimento. Va bene per sensori di movimento nascosti, luci automatiche e allarmi.
