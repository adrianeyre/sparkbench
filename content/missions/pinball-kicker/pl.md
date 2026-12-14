## title

Kicker do flippera

## summary

Przycisk i tranzystor uruchamiają elektromagnes 5 V, jak kicker w automacie do flippera. Dioda chroni tranzystor.

## complete

Elektromagnes to cewka z metalowym rdzeniem. Prąd w cewce wciąga rdzeń z kliknięciem. Gdy puścisz, cewka wyrzuca impuls napięcia. Dioda daje temu impulsowi drogę dookoła cewki, więc tranzystor nie ulega uszkodzeniu.

## step:add-solenoid

Dodaj **elektromagnes**. Taki na **5 V** pasuje do tej baterii. Jedna nóżka idzie przy czerwonym przewodzie. Druga idzie przy kolektorze (C) tranzystora. Naciśnij **Uruchom**, zaznacz przycisk i użyj **Wciśnij i przytrzymaj**: elektromagnes się wciąga.

## step:add-flyback

Dodaj **diodę** równolegle do elektromagnesu, z jej paskiem do czerwonego przewodu. Przechwytuje impuls, gdy elektromagnes puszcza.

## hint:needs-solenoid

Przeciągnij **elektromagnes** z szuflady **Części**.

## hint:solenoid-not-to-plus

Jedna nóżka elektromagnesu musi dzielić kolumnę z czerwonym przewodem.

## hint:solenoid-not-on-collector

Druga nóżka elektromagnesu musi dzielić kolumnę z kolektorem (C) tranzystora.

## hint:solenoid-current

Elektromagnes nie dostaje jeszcze właściwego prądu.

## hint:solenoid-off

Elektromagnes stoi. Zaznacz przycisk i użyj **Wciśnij i przytrzymaj**.

## hint:diode-not-on-coil

Gładki koniec diody musi łączyć się z nóżką elektromagnesu przy tranzystorze.

## hint:diode-not-to-plus

Koniec diody z paskiem musi sięgać do czerwonego przewodu.

## deeper:plunger-force

Siła ciągu elektromagnesu rośnie wraz z prądem i liczbą zwojów drutu. Elektromagnes 5 V jak ten pobiera około 200 mA. Ten na 12 V ma więcej zwojów cieńszego drutu, więc ciągnie mocniej z wyższego zasilania.
