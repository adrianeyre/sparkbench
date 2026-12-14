## title

Vad läser varje ingång i vila?

## summary

Tangentbord och ingångsmoduler drar en kabel åt ena hållet när de trycks. Säg vad var och en läser i vila.

## question:keypad-1x4-rest

Ett 1×4-tangentbord har sin COM-kabel på −. Tangent 1 har ett 10 kΩ pull-up till en 5 V-matning. Ingen tangent är nedtryckt. Vilken spänning är det vid K1?

## explain:keypad-1x4-rest

Utan nedtryckt tangent förbinder ingenting K1 med −. Pull-up-motståndet håller den på 5 V. En nedtryckt tangent skulle dra den till 0 V.

## question:keypad-4x4-rest

Ett 4×4-tangentbord har rad 1 uppdragen till 5 V av ett motstånd på 10 kΩ. Kolumn 1 ligger på −. Ingen tangent är nedtryckt. Vilken spänning är det vid R1?

## explain:keypad-4x4-rest

Varje tangent är en strömbrytare mellan en rad och en kolumn. Utan någon nedtryckt är rad 1 inte förbunden med kolumn 1. Pull-up-motståndet håller R1 på 5 V.

## question:keypad-3x4-rest

Ett 3×4-tangentbord har rad 2 uppdragen till 5 V av ett motstånd på 10 kΩ. Kolumn 3 ligger på −. Ingen tangent är nedtryckt. Vilken spänning är det vid R2?

## explain:keypad-3x4-rest

En tangent förbinder sin rad med sin kolumn bara medan den är nedtryckt. I vila håller pull-up-motståndet R2 på 5 V. Att trycka på 6-tangenten skulle dra den till 0 V.

## question:nav-rest

En 5-vägs strömbrytare har COM på −. Dess UP-stift har ett 10 kΩ pull-up till 5 V. Ingen trycker på den. Vilken spänning är det vid UP?

## explain:nav-rest

Att trycka UP förbinder dess stift med COM, som ligger på 0 V. Ingen trycker, så pull-up-motståndet håller stiftet på 5 V.

## question:joystick-centre

En joystickmodul sitter på en 5 V-matning, med spaken i mitten. Vilken spänning är det vid VRx?

## explain:joystick-centre

Varje axel är en potentiometer med spaken på sin släpkontakt. I mitten är släpkontakten halvvägs, så VRx är hälften av 5 V: 2,5 V.

## question:ad-keypad-rest

Ett AD-tangentbord sitter på en 5 V-matning. Ingen knapp är nedtryckt. Vilken spänning är det vid OUT?

## explain:ad-keypad-rest

OUT är uppdragen till matningen genom 2 kΩ. Utan någon nedtryckt knapp drar ingenting ner den, så OUT ligger på 5 V. Varje knapp skulle dra den till en egen lägre spänning.

## question:encoder-rest

En vridenkoder sitter på en 5 V-matning. Dess ratt står still. Vilken spänning är det på dess CLK-stift?

## explain:encoder-rest

Enkodern har ett 10 kΩ pull-up på CLK. Medan ratten står still drar ingenting ner CLK, så den läser 5 V.
