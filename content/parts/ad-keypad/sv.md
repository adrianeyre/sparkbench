<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ett **AD-tangentbord** lägger 5 knappar på en analog Pinne. En kedja av motstånd sitter bakom knapparna, så varje knapp drar ner OUT till sin egen spänning.

Utan knapptryck ligger OUT på matningen och analogRead ger 1023. Knapp 1 drar den ända ner till ungefär 0. De andra knapparna ger ungefär 145, 330, 505 och 740. Programmet läser OUT och kollar vilket intervall värdet ligger i.

Om två knappar trycks samtidigt vinner den som ligger närmast kedjans början.

På Arbetsbänken: tryck på en knapp under en Körning för att hålla ner den.
