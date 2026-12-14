<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4051** er en analog multiplekser: en elektronisk drejekontakt med otte stillinger. Tre adresselinjer, A, B og C, vælger én af kanalerne 0 til 7 og forbinder den til COM. Signaler går begge veje, så den kan dele én analog pin mellem otte knapper eller sensorer, eller sende ét signal ud til ét af otte steder.

Den er en chip med 16 ben, der kører på 3 til 18 V mellem VDD og VSS. INH høj slår alle kontakter fra. VEE er den laveste spænding, et signal må nå; bind den til VSS for signaler mellem 0 V og VDD. Hver kontakt har omkring hundrede ohm, når den er tændt, så den passer til spændinger og små strømme, ikke til motorer eller kraftige lamper.

For at læse en kanal skal du sætte A, B og C til dens nummer binært, vente et øjeblik på kontakten og derefter læse COM.
