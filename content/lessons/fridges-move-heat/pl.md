## title

Jak lodówka przenosi ciepło

## summary

Lodówka wypompowuje ciepło z wnętrza. Jej termostat trzyma pompę włączoną, dopóki w środku jest za ciepło.

## overview

Lodówka nie robi zimna. **Przenosi ciepło**. Pompa, **sprężarka**, przepycha specjalny gaz przez obieg rurek.

W lodówce gaz rozpręża się i robi się zimny, więc pobiera ciepło. Na zewnątrz, z tyłu, sprężarka go spręża i robi się gorący, więc oddaje ciepło. Dlatego tył lodówki jest ciepły.

**Klimatyzator** to ta sama maszyna: przenosi ciepło z twojego pokoju na zewnątrz.

Termostat lodówki działa odwrotnie niż termostat grzejnika. Zamyka się, gdy jest **za ciepło**, żeby sprężarka pracowała, i otwiera się, gdy jest dość zimno.

## components

- **Sieć elektryczna**: 230 V prądu przemiennego.
- **Termostat**: jego **Działanie** to **Utrzymuj chłód**, ustawiony na 4 °C. Jego **Temperatura** to powietrze w lodówce.
- **Lampa**: świeci, gdy sprężarka by pracowała.

## circuit

Naciśnij **Uruchom**. Lodówka ma jeszcze temperaturę pokojową, więc termostat jest zamknięty i lampa świeci: sprężarka pracuje.

Zaznacz termostat i przesuń jego **Temperatura** w dół do 2 °C. Styki się otwierają i lampa gaśnie: sprężarka staje. Przesuń w górę do 6 °C i znów rusza.

## maths

Termostat włącza sprężarkę przy:

$$ T_on = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

i wyłącza ją przy:

$$ T_off = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:heat-pumps

Lodówka to pompa ciepła. Przenoszenie ciepła kosztuje mniej energii niż jego wytwarzanie: dobra pompa ciepła przenosi 3 lub 4 dżule ciepła na każdy dżul prądu. Odwrócona, ta sama maszyna może ogrzewać dom, zabierając ciepło z zimnego powietrza albo gruntu na zewnątrz. Ten stosunek to COP, współczynnik wydajności.
