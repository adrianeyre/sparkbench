## title

Jak działa termostat

## summary

Termostat wyłącza grzejnik, gdy jest wystarczająco ciepło, i włącza go znowu, gdy się ochłodzi.

## overview

Sam grzejnik robi się coraz gorętszy. **Termostat** temu zapobiega. To wyłącznik, który czuje temperaturę.

W środku jest **pasek bimetalowy**: dwa metale sklejone ze sobą. Jeden metal rozszerza się bardziej niż drugi, gdy się nagrzewa, więc pasek się wygina. Gdy wygnie się wystarczająco, rozsuwa styki i grzejnik się wyłącza. Gdy stygnie, prostuje się i styki znów się zamykają.

Tak grzejnik klika: włącza się i wyłącza, a temperatura zostaje blisko **temperatury ustawionej**.

## components

- **Sieć elektryczna**: 230 V prądu przemiennego, z brązową fazą i niebieskim neutralnym.
- **Termostat**: ustawiony na 60 °C. Leży na grzałce, więc czuje jej temperaturę.
- **Grzałka**: 1000 W. Sama doszłaby do 100 °C.

## circuit

Naciśnij **Uruchom** i zaznacz grzałkę. Patrz, jak rośnie temperatura.

Przy około 60 °C termostat się otwiera i grzałka trochę stygnie. Potem się zamyka i grzałka znów się nagrzewa. Zaznacz termostat, żeby zobaczyć jego styki.

Zmień **Ustawiona temperatura** na 40 °C. Teraz grzałka utrzymuje się przy 40 °C.

## maths

Grzałka nagrzewa się najpierw szybko, potem wolniej. Gdyby była cały czas włączona, doszłaby do {{ heater.maxTemperature : °C }}. Po czasie t ma:

$$ T = T_max − (T_max − 20) / e^(t / τ) $$

τ to jej **czas nagrzewania**, {{ heater.warmUpTime : s }}. Termostat otwiera się przy temperaturze ustawionej plus połowa histerezy, a zamyka przy niej minus połowa:

$$ T_open = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

$$ T_close = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:hysteresis

Różnica między dwoma punktami przełączania to **histereza**. Bez niej styki trzepotałyby wiele razy na sekundę dokładnie przy temperaturze ustawionej i szybko by się zużyły. Większa histereza to mniej kliknięć, ale większe wahania temperatury. Termostaty pokojowe mają około 0,5 °C; piekarnik może mieć 10 °C.
