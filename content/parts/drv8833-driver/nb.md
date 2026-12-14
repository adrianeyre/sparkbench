<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **DRV8833** er et lite kort med to H-broer. Den kan drive to små DC-motorer, eller én steppermotor, fra 2,7 V til 10,8 V.

Hver motor har to innganger. Én høy og én lav får motoren til å gå én vei. Bytt dem om, så går den den andre veien. Begge lave lar den trille fritt, og begge høye bremser den.

For å styre farten sender du PWM til den ene inngangen og holder den andre lav.

EEP må være høy, ellers sover brikken. Hver utgang gir opptil omtrent 1,5 A.
