<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **pH-probe med kort** måler hvor surt eller basisk vann er. Proben er en glasselektrode på en kabel til en BNC-kontakt; kortet gjør den bitte lille spenningen om til en som et kort kan lese på PO: omtrent 2,5 V ved pH 7 (nøytralt), 0,18 V mer for hver pH-enhet surere og 0,18 V mindre for hver enhet mer basisk, med 5 V forsyning.

De seks pinnene i rekken er TO, DO, PO, G, G og V+. Koble V+ til 5 V, en G til jord og PO til en analog pinne; regn ut pH som 7 + (2,5 − volt) ÷ 0,18. TO gir en spenning fra en termistor som stiger når vannet blir varmere, og DO går høy når pH når grensen du stiller inn med trimmeren på kortet (innstillingen **pH-grense**).

Still inn **pH** (0–14) og **Temperatur** for vannet mens en kjøring pågår. Ekte prober må kalibreres i bufferløsninger; her er kurven helt nøyaktig.
