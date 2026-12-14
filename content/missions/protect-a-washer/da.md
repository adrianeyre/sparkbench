## title

Beskyt en vaskemaskine med en fejlstrømsafbryder

## summary

Forbind en fejlstrømsafbryder foran en vaskemaskine, så en lækage til jord slår den fra.

## complete

Al vaskemaskinens strøm går ud gennem fejlstrømsafbryderens fase og kommer tilbage gennem dens nul. Hvis noget lækkede væk til jord, ville fejlstrømsafbryderen opdage det og udløse. Arbejd aldrig på rigtig netspænding: det her er en simulation.

## step:wire-the-rcd-in

Tilføj en **fejlstrømsafbryder**. Forbind forsyningens L til dens **Lin** og forsyningens N til dens **Nin**.

## step:wire-the-washer

Forbind fejlstrømsafbryderens **Lout** til vaskemaskinens L og dens **Nout** til vaskemaskinens N. Vaskemaskinens E er allerede jordet.

## step:run-the-washer

Tryk på **Kør**. Vaskemaskinen trækker omkring 8,7 A gennem fejlstrømsafbryderen, og intet lækker.

## tip:wire-the-rcd-in

Både fasen og nullen går gennem en fejlstrømsafbryder.

## tip:wire-the-washer

Out-klemmerne sidder på vaskemaskinens side af fejlstrømsafbryderen.

## tip:run-the-washer

Tryk på Kør og lad den køre.

## hint:rcd-live-in

Forbind forsyningens L til fejlstrømsafbryderens Lin.

## hint:rcd-neutral-in

Forbind forsyningens N til fejlstrømsafbryderens Nin.

## hint:washer-live

Forbind fejlstrømsafbryderens Lout til vaskemaskinens L.

## hint:washer-neutral

Forbind fejlstrømsafbryderens Nout til vaskemaskinens N.

## hint:washer-off

Der går ingen strøm gennem fejlstrømsafbryderen. Kører kredsløbet?

## deeper:thirty-milliamps

En fejlstrømsafbryder sammenligner strømmen, der går ud på fasen, med strømmen, der kommer tilbage på nullen. De skal være ens. Hvis 30 mA eller mere forsvinder, løber den et sted, den ikke skal, måske gennem et menneske. Fejlstrømsafbryderen afbryder strømmen på brøkdele af et sekund.
