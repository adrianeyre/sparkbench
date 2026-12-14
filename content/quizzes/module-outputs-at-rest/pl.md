## title

Wyjścia modułów w spoczynku

## summary

Każdy moduł nie wyczuwa niczego niezwykłego. Przewidź napięcie na jego pinie OUT albo prąd, jaki przepuszcza przez diodę LED.

## question:flame-at-rest

Moduł czujnika płomienia jest zasilany napięciem 5 V i nie widzi płomienia. Jakie napięcie jest na jego pinie OUT?

## explain:flame-at-rest

Czujnik płomienia ściąga OUT w dół tylko wtedy, gdy widzi płomień. W spoczynku rezystor w środku trzyma OUT na poziomie zasilania: 5 V.

## question:line-sensor-over-white

Czujnik śledzenia linii jest zasilany napięciem 5 V i znajduje się 10 cm nad zwykłym papierem. Jakie napięcie jest na jego pinie OUT?

## explain:line-sensor-over-white

Czujnik ściąga OUT w dół tylko wtedy, gdy jest bardzo blisko powierzchni. Przy 10 cm rezystor w środku trzyma OUT na poziomie zasilania: 5 V.

## question:knock-at-rest

Moduł czujnika stuku jest zasilany napięciem 5 V i nikt nie puka. Jakie napięcie jest na jego pinie OUT?

## explain:knock-at-rest

Czujnik stuku ściąga OUT w dół, gdy poczuje stuknięcie. W spoczynku rezystor trzyma OUT na poziomie zasilania: 5 V.

## question:reed-module-no-magnet

Moduł kontaktronu jest zasilany napięciem 3,3 V i w pobliżu nie ma magnesu. Jakie napięcie jest na jego pinie OUT?

## explain:reed-module-no-magnet

Magnes ściąga OUT w dół, zwierając kontaktron. Bez magnesu rezystor trzyma OUT na poziomie zasilania: 3,3 V.

## question:heat-switch-cool

Moduł przełącznika cieplnego trzyma OUT w stanie niskim w chłodnym pokoju. Rezystor 330 Ω i czerwona dioda LED biegną od zasilania 5 V do OUT. Dioda LED zabiera około 1,8 V. Jaki prąd płynie?

## explain:heat-switch-cool

W chłodnym pokoju przełącznik modułu łączy OUT z masą, więc prąd ma drogę powrotną. Na rezystorze jest 5 − 1,8 = 3,2 V. 3,2 V ÷ 330 Ω to około 9,7 mA.

## question:gas-in-clean-air

Moduł czujnika gazu trzyma OUT w stanie niskim w czystym powietrzu. Rezystor 470 Ω i czerwona dioda LED biegną od zasilania 9 V do OUT. Dioda LED zabiera około 1,8 V. Jaki prąd płynie?

## explain:gas-in-clean-air

W czystym powietrzu przełącznik modułu łączy OUT z masą. Na rezystorze jest 9 − 1,8 = 7,2 V. 7,2 V ÷ 470 Ω to około 15 mA.

## question:water-module-dry

Moduł czujnika wody trzyma OUT w stanie niskim, dopóki jego pola są suche. Rezystor 1 kΩ i czerwona dioda LED biegną od zasilania 5 V do OUT. Dioda LED zabiera około 1,8 V. Jaki prąd płynie?

## explain:water-module-dry

Dopóki pola są suche, przełącznik modułu łączy OUT z masą. Na rezystorze jest 5 − 1,8 = 3,2 V. 3,2 V ÷ 1000 Ω to 3,2 mA.

## question:voltage-module-on-nine

Moduł czujnika napięcia mierzy baterię 9 V. Dzieli napięcie przez 5. Jakie napięcie jest na jego pinie S?

## explain:voltage-module-on-nine

Dwa rezystory modułu dzielą napięcie baterii w stosunku 4 do 1. Pin S dostaje jedną piątą z 9 V: 1,8 V.
