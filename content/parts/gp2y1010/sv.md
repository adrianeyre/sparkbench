<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**GP2Y1010** är en billig optisk dammsensor i en svart låda med ett hål rakt igenom. Inuti lyser en infraröd lysdiod tvärs över hålet, och en ljussensor snett fångar ljuset som dammet sprider mot den: ju mer damm, desto högre spänning på Vo.

Lysdioden måste blinka: driv LED låg, vänta 0,28 ms, läs Vo med analogRead och låt sedan LED gå hög igen, ungefär var 10:e ms. Vo är ungefär 0,9 V i ren luft och stiger ungefär 0,5 V för varje 0,1 mg/m³ damm. Den behöver ett motstånd på 150 Ω och en kondensator på 220 µF på lysdiodens matning (V-LED), vilket de vanliga adapterkorten har.

Den passar för dammlarm och styrning av luftrenare.
