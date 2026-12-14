## title

Dewis byffer chwech

## summary

Mae byffer chwech yn troi foltedd synhwyrydd golau yn uchel neu'n isel glân.

## complete

Trodd y byffer foltedd meddal o'r synhwyrydd golau yn uchel neu'n isel cadarn. Yng ngolau dydd mae'r LED yn goleuo. Mae'r CD4050 a'r 74HC4050 ill dau yn copïo'r mewnbwn i'r allbwn, chwe gwaith drosodd.

## step:add-chip

Mae synhwyrydd golau (**LDR**) a gwrthydd 10 kΩ yn gwneud foltedd sy'n newid gyda golau. Ychwanegwch sglodyn **byffer chwech** ar draws y bwlch yn y canol, wrth ymyl y synhwyrydd. Mae'r naill neu'r llall yn iawn: CD4050 neu 74HC4050.

## step:add-led

O allbwn y sglodyn i'r ochr −, ychwanegwch **wrthydd** 330 Ω ac **LED** melyn. Pwyswch **Rhedeg**. Mae'n olau, felly mae'r LED yn goleuo.

## hint:needs-gate

Llusgwch y sglodyn byffer chwech o'r drôr **Rhannau** i'r bwlch yn y canol.

## hint:short-circuit

Mae'r ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynnwch y Gwifren sy'n eu huno.

## hint:needs-led

Llusgwch LED o'r drôr **Rhannau**.

## hint:led-off-when-it-should-be-on

Mae'r LED yn dywyll. Gwiriwch fod gan y sglodyn bŵer a bod yr LED yn wynebu'r ffordd gywir.

## deeper:buffer

Nid yw byffer yn gwrthdroi ei fewnbwn fel y mae giât NOT. Mae'n ei gopïo, ond gydag allbwn cryf a glân. Dewiswch yr LDR a gostwng **Lefel golau**: mae'r LED yn diffodd yn sydyn pan fydd y foltedd yn disgyn islaw lefel newid y byffer.
