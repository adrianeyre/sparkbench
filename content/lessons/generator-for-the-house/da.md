## title

En generator til huset

## summary

Ved et langt strømsvigt kan en generator forsyne huset. En omskifter holder det sikkert.

## overview

En **generator** har en motor, der drejer en spole i en magnet, og laver på den måde netstrøm.

Man må aldrig bare sætte en generator til husets ledninger. Hvis elnettet kom tilbage, ville de to kæmpe mod hinanden. Værre endnu: generatoren kunne sætte spænding på elnettets kabler på gaden, hvor der måske arbejder folk.

Derfor har huset en **omskifter**. I den ene stilling forbinder den huset med elnettet. I den anden med generatoren. Aldrig med begge.

## components

- **Elnet**: slukket. Der er strømsvigt.
- **Generator**: kører.
- **Omskifter**: i stillingen **Elnet**.
- **Lampe**: lyset i huset.

## circuit

Tryk på **Kør**. Elnettet er slukket, så huset er mørkt.

Vælg omskifteren og sæt **Stilling** til **Generator**. Lampen lyser fra generatoren.

Når elnettet kommer tilbage, sætter du omskifteren tilbage på **Elnet**. Midterstillingen, **Fra**, forbinder huset med ingen af dem.

## maths

Lampen bruger {{ lamp.wattage : W }}. En generator skal give mindst den samlede effekt af alt, der kører på samme tid i huset:

$$ P_total = P_lamp + P_fridge + P_kettle $$

En lille generator på 2 kW kan klare lys og et køleskab, men ikke en elektrisk gennemstrømningsvandvarmer.

## deeper:break-before-make

En omskifter er "bryd før slut": den åbner den ene side, før den slutter den anden, så elnet og generator aldrig er forbundet, ikke engang et øjeblik. Den skifter både fasen og nullen. En automatisk omskifter gør det samme af sig selv: den starter generatoren, når elnettet falder ud, og skifter tilbage, når det kommer igen.
