## title

Lys under strømsvigt

## summary

En batteribackup oplades fra elnettet. Når elnettet svigter, holder batteriet lyset tændt.

## overview

Ved et **strømsvigt** forsvinder elnettet. Lamper, køleskabe og routere stopper alle sammen.

En **batteribackup** løser det. Så længe der er strøm, oplader den et stort batteri. Batteriet driver en **inverter**, der laver netstrøm til lamperne.

Når elnettet svigter, ændrer intet sig for lamperne. De har kørt på batteriet hele tiden. Batteriet holder bare op med at blive opladet.

## components

- **Elnet**: 230 V vekselspænding.
- **Batteribackup**: et batteri på 24 V med lader. Dens grønne lampe lyser, mens den lader.
- **Inverter**: laver batteriets jævnstrøm om til netstrøm.
- **Lampe**: 60 W.

## circuit

Tryk på **Kør**. Lampen lyser, og det gør den grønne ladelampe også.

Vælg elnettet og fjern fluebenet ved **Kontakt tændt**, som ved et strømsvigt. Ladelampen slukker, men lampen bliver ved med at lyse.

## maths

Lampen bruger {{ lamp.wattage : W }}. Inverteren har 90 % virkningsgrad og bruger selv 10 W, så batteriet giver:

$$ P_battery = (P_lamp + 10) / 0.9 = {{ (lamp.wattage + 10) / 0.9 : W }} $$

Et batteri på 24 V og 100 Ah gemmer 2,4 kWh, så det kan holde denne lampe tændt i mange timer.

## deeper:ups

En computers UPS (nødstrømsforsyning) virker sådan. En "online" UPS forsyner altid sin belastning gennem inverteren, så der er slet ingen afbrydelse, når elnettet svigter. En billigere "standby" UPS forsyner belastningen fra elnettet og skifter over til sin inverter på få millisekunder, når elnettet falder ud.
