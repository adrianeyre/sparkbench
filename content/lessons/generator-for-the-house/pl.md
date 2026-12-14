## title

Agregat dla domu

## summary

Przy długiej awarii prądu agregat może zasilać dom. Przełącznik sieć–agregat dba o bezpieczeństwo.

## overview

**Agregat** ma silnik, który obraca cewkę w magnesie, i tak wytwarza prąd sieciowy.

Nigdy nie wolno po prostu podłączyć agregatu do instalacji domu. Gdyby wrócił prąd z sieci, oba źródła walczyłyby ze sobą. Gorzej: agregat mógłby podać napięcie na kable sieci na ulicy, gdzie mogą pracować ludzie.

Dlatego dom ma **przełącznik sieć–agregat**. W jednej pozycji łączy dom z siecią. W drugiej z agregatem. Nigdy z obydwoma.

## components

- **Sieć elektryczna**: wyłączona. Jest awaria prądu.
- **Agregat**: pracuje.
- **Przełącznik sieć–agregat**: w pozycji **Sieć**.
- **Lampa**: światło w domu.

## circuit

Naciśnij **Uruchom**. Sieć jest wyłączona, więc w domu jest ciemno.

Zaznacz przełącznik i ustaw **Pozycja** na **Agregat**. Lampa świeci z agregatu.

Gdy prąd wróci, przestaw przełącznik z powrotem na **Sieć**. Środkowa pozycja, **Wyłączony**, nie łączy domu z niczym.

## maths

Lampa zużywa {{ lamp.wattage : W }}. Agregat musi dać co najmniej łączną moc wszystkiego, co pracuje naraz w domu:

$$ P_total = P_lamp + P_fridge + P_kettle $$

Mały agregat 2 kW poradzi sobie ze światłem i lodówką, ale nie z przepływowym podgrzewaczem wody.

## deeper:break-before-make

Przełącznik sieć–agregat działa "najpierw rozłącz, potem połącz": otwiera jedną stronę, zanim zamknie drugą, więc sieć i agregat nigdy nie są połączone, nawet na chwilę. Przełącza fazę i przewód neutralny. Automatyczny przełącznik robi to samo sam: uruchamia agregat, gdy sieć zawiedzie, i przełącza z powrotem, gdy prąd wróci.
