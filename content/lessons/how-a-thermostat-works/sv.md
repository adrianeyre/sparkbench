## title

Hur en termostat fungerar

## summary

En termostat slår av ett element när det är varmt nog, och på igen när det svalnar.

## overview

Ett element ensamt blir bara varmare och varmare. En **termostat** hindrar det. Den är en strömbrytare som känner temperaturen.

Inuti finns en **bimetallremsa**: två metaller som sitter ihop. Den ena metallen utvidgar sig mer än den andra när den blir varm, så remsan böjer sig. När den böjer sig tillräckligt drar den isär kontakterna och elementet slås av. När den svalnar rätar den ut sig och kontakterna sluts igen.

Så klickar elementet av och på, och temperaturen håller sig nära den **inställda temperaturen**.

## components

- **Elnät**: 230 V växelspänning, med en brun fas och en blå nolla.
- **Termostat**: inställd på 60 °C. Den sitter på elementet, så den känner dess temperatur.
- **Värmeelement**: 1000 W. Ensamt skulle det nå 100 °C.

## circuit

Tryck på **Kör** och markera värmeelementet. Se temperaturen stiga.

Runt 60 °C klickar termostaten upp och elementet svalnar lite. Sedan sluter den och elementet värms igen. Markera termostaten för att se dess kontakter.

Ändra **Inställd temperatur** till 40 °C. Nu håller sig elementet runt 40 °C.

## maths

Elementet värms snabbt först, sedan långsammare. Om det fick vara på skulle det nå {{ heater.maxTemperature : °C }}. Efter en tid t har det:

$$ T = T_max − (T_max − 20) / e^(t / τ) $$

τ är dess **uppvärmningstid**, {{ heater.warmUpTime : s }}. Termostaten öppnar vid den inställda temperaturen plus halva kopplingsdifferensen, och sluter vid den minus halva:

$$ T_open = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

$$ T_close = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:hysteresis

Skillnaden mellan de två kopplingspunkterna kallas **kopplingsdifferens**, eller hysteres. Utan den skulle kontakterna fladdra många gånger i sekunden precis vid den inställda temperaturen och slitas ut. En större differens ger färre klick men en större svängning i temperatur. Rumstermostater använder ungefär 0,5 °C; en ugns termostat kanske 10 °C.
