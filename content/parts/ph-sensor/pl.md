<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Sonda pH z płytką** mierzy, jak kwaśna albo zasadowa jest woda. Sonda to szklana elektroda na kablu zakończonym gniazdem BNC; płytka zamienia jej maleńkie napięcie na takie, które płytka może odczytać na PO: około 2,5 V przy pH 7 (obojętne), o 0,18 V więcej na każdą jednostkę pH bardziej kwaśną i o 0,18 V mniej na każdą jednostkę bardziej zasadową, przy zasilaniu 5 V.

Jej sześć pinów złącza to TO, DO, PO, G, G i V+. Podłącz V+ do 5 V, jeden G do masy, a PO do pinu analogowego; oblicz pH jako 7 + (2,5 − wolty) ÷ 0,18. TO daje napięcie z termistora, które rośnie, gdy woda się ogrzewa, a DO przechodzi w stan wysoki, gdy pH osiągnie granicę ustawioną potencjometrem na płytce (Ustawienie **Granica pH**).

Ustaw **pH** wody (0–14) i **Temperaturę** podczas Uruchomienia. Prawdziwe sondy trzeba kalibrować w roztworach buforowych; tutaj krzywa jest dokładna.
