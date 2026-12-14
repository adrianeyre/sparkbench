## title

Włączanie dużych odbiorników

## summary

Mały sygnał steruje przekaźnikiem, a przekaźnik włącza osobny odbiornik.

## overview

Pin albo przycisk może dać tylko mały prąd. Lampa, silnik albo grzejnik potrzebują znacznie więcej. Dlatego używamy **przełącznika, którym steruje inny obwód**.

Są dwa główne sposoby.

- **Tranzystor** nie ma ruchomych części. Jest szybki i mały. Ale przepuszcza prąd tylko w jedną stronę i ma niewielki spadek napięcia.
- **Przekaźnik** to cewka, która przyciąga metalowy styk. W środku jest prawdziwy przełącznik. Oddziela odbiornik od sygnału. Jest wolniejszy i klika.

Tutaj tranzystor włącza cewkę przekaźnika. Styki przekaźnika włączają potem światła. Widać, jak oba pomysły działają razem.

## components

- **Zasilacz DC**: 5 V.
- **Przycisk**: mały sygnał.
- **Rezystor bazy**: 4,7 kΩ.
- **Tranzystor NPN**: włącza cewkę przekaźnika.
- **Przekaźnik**: cewka przyciąga styk. COM to styk środkowy. NC jest zwarty w spoczynku. NO zwiera się, gdy cewka jest włączona.
- **Dioda zwrotna**: równolegle do cewki, żeby wyłapać przepięcie.
- **Dwie diody LED**: czerwona na NC i zielona na NO. Każda ma rezystor 330 Ω.

## circuit

Naciśnij **Uruchom**. Przekaźnik jest w spoczynku, więc czerwone światło się świeci.

Przytrzymaj przycisk. Tranzystor się włącza, cewka dostaje prąd i styk się przełącza. Czerwone gaśnie, a zielone się zapala.

Puść. Przekaźnik opada i czerwone wraca. Możesz zobaczyć, jak dioda wyłapuje przepięcie.

## maths

Przycisk musi przenieść tylko prąd bazy:

$$ I_B = (V − 0.7) / R_B $$

To około {{ (supply.voltage - 0.7) / base-resistor.resistance : A }}. Cewka bierze znacznie więcej, około 70 mA. Tranzystor uzupełnia różnicę.

Styki przekaźnika wytrzymują do 10 A. Jedno małe naciśnięcie włącza więc odbiornik wiele razy większy, niż przycisk by udźwignął. Obwód odbiornika ma też własną drogę, osobną od cewki.

## deeper:thyristor

**Tyrystor** to przełącznik, który się zatrzaskuje. Mały impuls go włącza i zostaje włączony, aż prąd ustanie. Używa się go do dużych obciążeń, na przykład w ściemniaczach do sieci. Ten symulator nie ma jeszcze tyrystora, więc tutaj robi to przekaźnik albo tranzystor.
