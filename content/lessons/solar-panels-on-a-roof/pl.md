## title

Panele słoneczne na dachu

## summary

Panel na dachu zasila falownik, który zapala lampy w domu. Panel musi dawać więcej mocy, niż one zużywają.

## overview

Panele słoneczne na dachu są zwrócone do słońca. Każdy daje do około 300 W w pełnym słońcu. **Falownik** zmienia ich prąd stały w prąd sieciowy dla domu.

Falownik nie jest doskonały. Traci trochę mocy jako ciepło i zużywa trochę na własną pracę. Więc panele muszą dawać więcej, niż zużywają lampy i reszta.

Gdy słońce schowa się za chmurą, panele dają mniej. Prawdziwe domy są też podłączone do sieci, która uzupełnia różnicę.

## components

- **Panel słoneczny**: 300 W w pełnym słońcu.
- **Falownik**: około 90 % sprawności, i sam zużywa 10 W.
- **Dwie lampy**: 100 W w kuchni i 60 W w przedpokoju.

## circuit

Naciśnij **Uruchom**. Obie lampy świecą. Zaznacz panel słoneczny, żeby zobaczyć jego napięcie i prąd.

Powoli przesuwaj **Światło słońca** w dół. Najpierw lampy świecą dalej. Gdy panel nie może już dać dość mocy, jego napięcie spada i falownik się wyłącza.

## maths

Lampy zużywają {{ kitchen.wattage + hall.wattage : W }}. Falownik dodaje 10 W i ma sprawność 90 %, więc panel musi dać:

$$ P_panel = (P_lamps + 10) / 0.9 = {{ (kitchen.wattage + hall.wattage + 10) / 0.9 : W }} $$

Symulator mierzy {{ P(panel) }} z panelu.

## deeper:mppt

Panel daje największą moc przy jednym napięciu, tutaj około 31 V: to jego punkt mocy maksymalnej. Prawdziwe falowniki cały czas przesuwają napięcie wejściowe, żeby znaleźć ten punkt, gdy zmienia się światło. To się nazywa MPPT, śledzenie punktu mocy maksymalnej. Panele na dachu łączy się często w łańcuchy po dziesięć lub więcej, więc falownik widzi kilkaset woltów.
