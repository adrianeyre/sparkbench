## title

Diody i wyświetlacze z usterkami

## summary

Każdy obwód powinien działać, ale jedna rzecz jest nie tak. Znajdź ją.

## question:guard-1n4007

Dioda 1N4007 chroni tę diodę LED, ale LED pozostaje ciemna. Co jest nie tak?

## hint:guard-1n4007

Spójrz na pasek na diodzie. W którą stronę powinien być skierowany?

## explain:guard-1n4007

1N4007 jest włożona odwrotnie, więc blokuje prąd. Pasek (katoda) musi być skierowany do diody LED, od baterii.

## question:guard-bat85

Dioda Schottky'ego BAT85 zasila tę diodę LED, ale LED pozostaje ciemna. Co jest nie tak?

## hint:guard-bat85

Dioda Schottky'ego to nadal dioda. W którą stronę jest skierowany jej pasek?

## explain:guard-bat85

BAT85 jest odwrócona, więc blokuje prąd. Odwróć ją z powrotem, a LED zaświeci.

## question:zener-backwards

Dioda Zenera 5,1 V powinna utrzymywać 5,1 V dla diody LED, ale LED pozostaje ciemna. Co jest nie tak?

## hint:zener-backwards

Dioda Zenera utrzymuje napięcie tylko włączona zaporowo: pasek w stronę +.

## explain:zener-backwards

Dioda Zenera jest włożona odwrotnie. Włączona w kierunku przewodzenia działa jak zwykła dioda i utrzymuje tylko 0,7 V, czyli za mało dla diody LED. Odwrócona utrzymuje 5,1 V.

## question:anode-common-to-minus

Segment a wyświetlacza ze wspólną anodą i dioda LED są połączone szeregowo i obie powinny świecić, ale pozostają ciemne. Co jest nie tak?

## hint:anode-common-to-minus

Dokąd powinna iść wspólna nóżka wyświetlacza ze wspólną anodą?

## explain:anode-common-to-minus

Wspólna nóżka jest na −, a wyświetlacz ze wspólną anodą potrzebuje jej na +. Wtedy każdy segment świeci, gdy jest ściągany do − przez swój rezystor.

## question:rgb-common-to-minus

Czerwona nóżka diody RGB ze wspólną anodą i dioda LED są połączone szeregowo i obie powinny świecić, ale pozostają ciemne. Co jest nie tak?

## hint:rgb-common-to-minus

Dokąd powinna iść wspólna nóżka diody RGB ze wspólną anodą?

## explain:rgb-common-to-minus

Wspólna nóżka jest na −, a dioda ze wspólną anodą potrzebuje jej na +. Gdy oba końce są na −, prąd nie może płynąć.

## question:bar-loose

Segment słupka LED i dioda LED są połączone szeregowo i obie powinny świecić, ale pozostają ciemne. Co jest nie tak?

## hint:bar-loose

Sprawdź, czy każda nóżka świecącego segmentu jest w tej samej kolumnie co przewód.

## explain:bar-loose

Nóżka katody segmentu jest w osobnej kolumnie. Nic nie łączy jej z diodą LED, więc przez segment nie może płynąć prąd.

## question:bridge-ac-open

Mostek prostowniczy powinien zapalić diodę LED, ale LED pozostaje ciemna. Co jest nie tak?

## hint:bridge-ac-open

Spójrz na dwie nóżki ~ mostka.

## explain:bridge-ac-open

Jedna nóżka ~ mostka nie jest połączona z zasilaniem. Mostek potrzebuje obu nóżek ~ podłączonych, inaczej nie może przez niego płynąć prąd.
