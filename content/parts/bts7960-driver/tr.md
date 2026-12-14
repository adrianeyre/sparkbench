<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**BTS7960** kartı, tek bir büyük DC motor için büyük bir H köprüsüdür. 43 A'e ve 27 V'a kadar dayanabilir, bu yüzden bir soğutucusu vardır.

Açmak için R_EN ve L_EN'i yükseğe getirin. Bir yöne sürmek için LPWM düşükken RPWM'ye PWM gönderin. Öbür yöne sürmek için LPWM'ye PWM gönderin.

VCC, karttan gelen 5 V mantık beslemesidir. B+ ve B− motor pilini alır. M+ ve M− motora gider.

VCC'de 5 V olmadan kart hiçbir şey yapmaz.
