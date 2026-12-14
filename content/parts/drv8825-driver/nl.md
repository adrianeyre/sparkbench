<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **DRV8825 stepperdriver** werkt zoals de A4988: pulsen op STEP laten een bipolaire stappenmotor stappen, en DIR bepaalt de richting. Hij kan tot 45 V aan en kan elke stap in 32 microstappen verdelen.

Hij maakt zijn eigen logicavoeding uit de motorvoeding, dus hij heeft geen VDD-pin. M0, M1 en M2 kiezen de grootte van de microstap, en de FLT-pin gaat laag als de chip uitschakelt.

Hij wordt gebruikt waar een stappenmotor meer spanning of een soepelere beweging nodig heeft.
