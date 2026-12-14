<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Klawiatura dotykowa** ma 12 pól, od 0 do 11, które wyczuwają palec bez ruchomych części. Układ w stylu MPR121 mierzy każde pole. Palec blisko pola zmienia, ile ładunku ono trzyma, i jego odczyt spada.

Układ rozmawia przez **I2C** pod adresem 0x5A, albo 0x5B do 0x5D, jeśli go zmienisz. Jego pin **IRQ** przechodzi w stan NISKI, gdy dotyk się zaczyna lub kończy. Puszcza go, gdy Program odczyta, które pola są dotknięte.

Działa na 3,3 V. Podłączenie go do 5 V może go uszkodzić.

Na Stanowisku dotknij pola podczas Uruchomienia, żeby je przytrzymać.
