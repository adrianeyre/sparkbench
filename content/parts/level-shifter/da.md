<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **niveauskifter** lader 5 V-logik og 3,3 V-logik tale sikkert sammen. Denne har fire kanaler, og signaler kan gå i begge retninger.

Den er et lille print med en lavspændingsside (LV) og en højspændingsside (HV). Forbind LV til 3,3 V, HV til 5 V og stel til begge. Hver kanal bruger en transistor med en pull-up-modstand på hver side, så hver side hviler på sin egen forsyning.

Brug den, hver gang et 5 V-board og et 3,3 V-board skal dele signaler, så 5 V aldrig når 3,3 V-benene.
