## title

Światło przy awarii prądu

## summary

Zasilanie awaryjne ładuje się z sieci. Gdy zabraknie prądu, akumulator utrzymuje światło.

## overview

Przy **awarii prądu** sieć przestaje działać. Lampy, lodówki i routery stają.

**Akumulatorowe zasilanie awaryjne** to rozwiązuje. Dopóki jest prąd, ładuje duży akumulator. Akumulator zasila **falownik**, który daje prąd sieciowy dla lamp.

Gdy zabraknie prądu w sieci, dla lamp nic się nie zmienia. Przez cały czas świeciły z akumulatora. Akumulator po prostu przestaje się ładować.

## components

- **Sieć elektryczna**: 230 V prądu przemiennego.
- **Akumulatorowe zasilanie awaryjne**: akumulator 24 V z ładowarką. Jego zielona lampka świeci podczas ładowania.
- **Falownik**: zmienia prąd stały akumulatora w prąd sieciowy.
- **Lampa**: 60 W.

## circuit

Naciśnij **Uruchom**. Lampa świeci, i zielona lampka ładowania też.

Zaznacz sieć elektryczną i odznacz **Włącz przełącznik**, jak przy awarii prądu. Lampka ładowania gaśnie, ale lampa świeci dalej.

## maths

Lampa zużywa {{ lamp.wattage : W }}. Falownik ma sprawność 90 % i sam zużywa 10 W, więc akumulator daje:

$$ P_battery = (P_lamp + 10) / 0.9 = {{ (lamp.wattage + 10) / 0.9 : W }} $$

Akumulator 24 V o pojemności 100 Ah gromadzi 2,4 kWh, więc może zasilać tę lampę przez wiele godzin.

## deeper:ups

Tak działa UPS komputera. UPS typu "online" zawsze zasila odbiornik przez falownik, więc przy awarii sieci nie ma żadnej przerwy. Tańszy UPS "standby" zasila odbiornik z sieci i przełącza się na falownik w kilka milisekund, gdy sieć zawiedzie.
