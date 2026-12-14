## title

Brødristeren, der skyder op

## summary

En afbryder slukker brødristeren én gang, når brødet er færdigt, og bliver slukket.

## overview

En brødrister holder ikke dit brød varmt. Den varmer det én gang, stopper og skyder det op.

Så dens kontakt er en **afbryder**, ikke en almindelig termostat. Den åbner én gang, når det er varmt nok, og bliver åben. Den slutter ikke igen, når brødristeren køler af. Til næste skive trykker du håndtaget ned igen.

Elkedler virker på samme måde. Damp rammer en bimetalskive, der springer om og slukker kedlen.

## components

- **Elnet**: 230 V vekselspænding.
- **Termostat**: dens **Funktion** er **Afbryd én gang**, ved 150 °C.
- **Varmelegeme**: 1000 W. Alene ville det nå 250 °C.

## circuit

Tryk på **Kør** og vælg varmelegemet. Det varmes hurtigt op.

Ved 150 °C åbner afbryderen. Varmelegemet begynder at køle af, og afbryderen bliver åben, selv når det er koldt igen. Vælg termostaten for at se dens kontakter.

Tryk på **Kør** igen for næste skive.

## maths

Hvis det blev ved med at være tændt, ville varmelegemet nå {{ heater.maxTemperature : °C }}. Det afbryder ved {{ thermostat.setTemperature : °C }}. Tiden, det tager, er:

$$ t = τ × ln((T_max − 20) / (T_max − T_cut)) $$

Med en opvarmningstid τ på {{ heater.warmUpTime : s }} er det omkring {{ heater.warmUpTime * 0.83 : s }}. Hæv den indstillede temperatur for mørkere ristet brød.

## deeper:real-toasters

Mange rigtige brødristere bruger en timer, ikke en termostat. En lille kondensator lades op gennem en modstand; når den når en bestemt spænding, slipper en elektromagnet håndtaget, og brødet skyder op. Ristningsknappen ændrer modstanden og dermed tiden. Gamle brødristere brugte en bimetalstrimmel med sit eget lille varmelegeme.
