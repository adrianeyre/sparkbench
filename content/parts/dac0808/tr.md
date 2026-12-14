<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DAC0808**, 8 bitlik bir dijitalden analoğa dönüştürücüdür (DAC). A1'den A8'e kadar pinlerinden 0 ile 255 arasında bir sayı okur; A1 en anlamlı bittir. Sonra IOUT pini referans akımın 256'da o kadarını çeker. Referans akım, bir direnç üzerinden VREF(+)'ya akan akımdır; örneğin 5 V'tan 10 kΩ ile 0.5 mA.

16 pinli bir çiptir. VCC +5 V alır ve **VEE**, −9 V gibi negatif bir besleme ister. Bu, IOUT'un 0 V'ta çalışmasını sağlar. IOUT voltaj değil akım verir, bu yüzden genellikle bir op-amp'in − girişini besler. Op-amp'in çıkışından o girişe geri giden bir direnç akımı voltaja çevirir: 5 kΩ'dan geçen 0.5 mA, 2.5 V'tur.

Bir kart sekiz pinine bir sayı yazıp sabit bir voltaj elde edebilir. Sayıyı hızla değiştirin, rampalar, üçgenler ve sinüs dalgaları üretir.
