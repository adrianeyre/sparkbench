<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TMC2208**, neredeyse sessiz bir step motor sürücüsüdür. Bir A4988 ile aynı StepStick soketine oturur.

VIO kartın 3,3 V ya da 5 V'unu alır. VM, 36 V'a kadar motor beslemesini alır. EN düşük olunca açılır.

STEP'teki her darbe motoru bir mikro adım ilerletir. DIR dönüş yönünü belirler.

MS1 ve MS2, her adım için 8, 2, 4 ya da 16 mikro adım seçer. İkisi de düşükken 8 kullanır.
