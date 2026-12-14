## title

Lampa słoneczna

## summary

Panel słoneczny zmienia światło słońca w prąd. Falownik zmienia go w prąd sieciowy dla lampy.

## overview

**Panel słoneczny** składa się z wielu **ogniw słonecznych**. Każde ogniwo zmienia światło w małe napięcie stałe, około pół wolta. Sześćdziesiąt w rzędzie daje około 30 V.

Lampa sieciowa potrzebuje prądu przemiennego, nie stałego. **Falownik** zmienia prąd stały w prąd sieciowy.

W pełnym słońcu panel daje dużo mocy i lampa świeci. Ale gdy słońce zachodzi, panel nie daje nic i lampa gaśnie. To jest problem energii słonecznej.

## components

- **Panel słoneczny**: 100 W w pełnym słońcu.
- **Falownik**: prąd stały na wejściu, prąd sieciowy na wyjściu. Potrzebuje co najmniej 21,6 V, żeby wystartować.
- **Lampa**: 25 W.

## circuit

Naciśnij **Uruchom**. W pełnym słońcu falownik startuje i lampa świeci.

Zaznacz panel słoneczny i przesuń **Światło słońca** w dół do 0, jakby zapadała noc. Napięcie panelu spada, falownik się wyłącza i lampa gaśnie.

## maths

Moc panelu to jego napięcie razy prąd:

$$ P = V × I = {{ V(panel) * I(panel) : W }} $$

Falownik traci trochę mocy jako ciepło, więc panel musi dawać więcej, niż zużywa lampa.

## deeper:garden-lights

Słoneczna lampka ogrodowa rozwiązuje problem nocy akumulatorem. W dzień mały panel ładuje akumulator. Gdy czujnik światła zauważy, że jest ciemno, mały układ zapala diodę LED, która świeci całą noc z akumulatora. Diody LED potrzebują tylko kilku setnych wata, więc wystarczy maleńki panel.
