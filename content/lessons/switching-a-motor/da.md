## title

At køre en motor

## summary

En transistor tænder og slukker en motor, og en diode fanger sparket, når den stopper.

## overview

En motor har brug for meget mere strøm end en LED. En lille kontakt eller et ben på en mikrocontroller kan ikke bære den. Så en **transistor** tager det tunge arbejde. En lille strøm ind i dens basis lader en stor strøm løbe gennem motoren.

En motor er også en spole af tråd. Når du afbryder strømmen, skubber spolen tilbage. Den laver et kort, højt spændingspigge. Det er **sparket**. Det kan ødelægge transistoren.

En **frihjulsdiode** løser det. Den sidder henover motoren, den forkerte vej rundt. Normalt gør den ingenting. Når sparket kommer, giver den strømmen en sikker vej rundt om spolen.

## components

- **Batteripakke**: 4 × AA-celler, omkring 6 V.
- **Kontakt**: står i stedet for en knap eller et mikrocontrollerben. Den starter slukket.
- **Basismodstand**: 2,2 kΩ. Den begrænser basisstrømmen.
- **Darlington-transistor**: en TIP120. Den tænder og slukker motoren.
- **DC-motor**: belastningen.
- **Ensretterdiode**: frihjulsdioden, henover motoren.

## circuit

Tryk på **Kør**. Motoren står stille.

Vælg kontakten og sæt flueben ved **Kontakt tændt**. Motoren sætter i gang. Det tager et øjeblik, fordi den har vægt at flytte.

Sluk igen. Motoren løber ud, til den står stille. Dioden tager sparket, så transistoren er i sikkerhed.

## maths

Basismodstanden bestemmer basisstrømmen. Darlingtonen skal bruge omkring 1,4 V:

$$ I_B = (V − 1.4) / R_B $$

Det er omkring {{ (battery.voltage - 1.4) / base-resistor.resistance : A }}. Transistoren gør det til en meget større motorstrøm.

En motor, der drejer, laver sin egen spænding, **modspændingen**. Den skubber imod batteriet. Så en motor, der kører, tager mindre strøm end en, der sidder fast. Lige nu tager motoren {{ I(motor) }}, og dens effekt er {{ P(motor) }}.

## deeper:speed

For at ændre en motors hastighed kan du tænde og slukke den meget hurtigt. Det kaldes **PWM**. Hvis den er tændt halvdelen af tiden, får motoren omkring halvdelen af effekten. Dioden betyder endnu mere her, fordi sparket kommer i hver cyklus.
