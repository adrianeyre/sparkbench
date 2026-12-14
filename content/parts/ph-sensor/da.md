<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **pH-føler med print** måler, hvor sur eller basisk vand er. Føleren er en glaselektrode på et kabel til et BNC-stik; printet gør dens lillebitte spænding til en, som et board kan læse på PO: ca. 2,5 V ved pH 7 (neutral), 0,18 V mere for hver pH-enhed mere sur og 0,18 V mindre for hver enhed mere basisk, på en 5 V-forsyning.

Dets seks ben på listen er TO, DO, PO, G, G og V+. Forbind V+ til 5 V, en G til stel og PO til et analogt ben; regn pH ud som 7 + (2,5 − volt) ÷ 0,18. TO giver en spænding fra en termistor, der stiger, når vandet bliver varmere, og DO går høj, når pH når den grænse, du har indstillet med printets trimmer (indstillingen **pH-grænse**).

Indstil vandets **pH** (0–14) og **Temperatur**, mens en kørsel er i gang. Rigtige følere skal kalibreres i bufferopløsninger; her er kurven præcis.
