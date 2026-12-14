## title

Ett elverk för huset

## summary

Vid ett långt strömavbrott kan ett elverk driva huset. En omkopplare håller det säkert.

## overview

Ett **elverk** har en motor som snurrar en spole i en magnet, och gör på så sätt nätström.

Du får aldrig bara koppla in ett elverk i husets ledningar. Om elnätet kom tillbaka skulle de två slåss. Värre: elverket kunde göra nätkablarna på gatan strömförande, där människor kanske arbetar.

Därför har huset en **omkopplare**. I ett läge kopplar den huset till elnätet. I det andra till elverket. Aldrig till båda.

## components

- **Elnät**: avslaget. Det är strömavbrott.
- **Elverk**: går.
- **Omkopplare**: i läget **Elnät**.
- **Lampa**: ljuset i huset.

## circuit

Tryck på **Kör**. Elnätet är avslaget, så huset är mörkt.

Markera omkopplaren och ställ **Läge** på **Elverk**. Lampan lyser från elverket.

När elnätet kommer tillbaka ställer du omkopplaren på **Elnät** igen. Mittläget, **Av**, kopplar huset till ingetdera.

## maths

Lampan använder {{ lamp.wattage : W }}. Ett elverk måste ge minst den totala effekten av allt som går samtidigt i huset:

$$ P_total = P_lamp + P_fridge + P_kettle $$

Ett litet elverk på 2 kW klarar belysning och ett kylskåp, men inte en elektrisk dusch.

## deeper:break-before-make

En omkopplare är "bryt före slut": den öppnar ena sidan innan den sluter den andra, så elnätet och elverket är aldrig ihopkopplade, inte ens ett ögonblick. Den kopplar om både fasen och nollan. En automatisk omkopplare gör samma sak själv: den startar elverket när elnätet faller bort och kopplar tillbaka när det kommer tillbaka.
