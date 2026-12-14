## title

Varmt vand til morgenen

## summary

Et tænd-sluk-ur tænder varmtvandsbeholderen om natten, så vandet er varmt, når du vågner.

## overview

Mange huse varmer deres vand i en beholder med en **elpatron**: et stort varmelegeme, der sidder i vandet.

Strøm kan være billigere om natten. Så et **tænd-sluk-ur** tænder beholderen sent om natten og slukker den igen før morgenen. Beholderen holder vandet varmt, til du skal bruge det.

Et tænd-sluk-ur er et ur med kontakter. Det slutter dem på sin **tændtid** og åbner dem på sin **sluktid**, hver dag.

## components

- **Elnet**: 230 V vekselspænding.
- **Tænd-sluk-ur**: tænder efter 5 sekunder, slukker efter 25 sekunder.
- **Varmelegeme**: 3000 W, som en elpatron. Det varmer vandet til 80 °C.

## circuit

Tryk på **Kør**. Simuleringens ur starter ved midnat. Her står hvert sekund for en meget længere tid i en rigtig nat.

De første 5 sekunder forbliver vandet koldt. Så slutter uret, og vandet bliver varmt. Ved 25 sekunder åbner det, og vandet køler langsomt af.

Vælg tænd-sluk-uret og skift dets tider **Tænd kl.** og **Sluk kl.**.

## maths

Beholderen er tændt i:

$$ t_on = {{ timer.offTime - timer.onTime : s }} $$

En beholder på 3000 W bruger 3 kW. I energi er det 3 kWh for hver time, den er tændt:

$$ E = P × t $$

## deeper:off-peak

Nattakster koster mindre for strøm, der bruges om natten, når efterspørgslen er lav. Uret sættes ofte til nogle timer før daggry. En velisoleret beholder taber kun nogle få grader om dagen, så vand, der er varmet klokken 4, er stadig varmt om aftenen. Mange beholdere har også en termostat, der slukker varmelegemet, når vandet er omkring 60 °C.
