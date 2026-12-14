<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **23LC1024** is een geheugenchip: 1 Mbit statisch RAM, dat is 131072 bytes. Een board bewaart er bytes in en leest ze terug via SPI. Zoals al het RAM vergeet hij alles als de stroom uitgaat.

Het is een chip met 8 pinnen die werkt op 2,5 V tot 5,5 V. CS, SCK, SI en SO zijn zijn SPI-pinnen. **HOLD** moet HIGH gehouden worden, anders pauzeert de chip en negeert hij de klok. Om te schrijven trek je CS LOW en stuur je 0x02, een adres van drie bytes en dan de data. Om te lezen stuur je 0x03 en het adres, en blijf je klokken om de bytes terug te krijgen. In zijn gewone sequentiële modus telt het adres vanzelf op, dus een lang blok bytes gaat in één bericht.

Hij geeft een klein board veel meer geheugen dan het zelf heeft, voor geluidssamples, schermbuffers of een logboek met metingen.
