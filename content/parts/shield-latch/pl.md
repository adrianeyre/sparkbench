<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC595** to rejestr przesuwny z zatrzaskiem: układ z 16 pinami, który z trzech pinów robi osiem wyjść. Wysyłasz mu bajt bit po bicie. Każde zbocze narastające na pinie zegara (SRCLK) wsuwa pin danych (SER) do środka, a zbocze narastające na pinie zatrzasku (RCLK) kopiuje wszystkie osiem bitów naraz na wyjścia od QA do QH.

Włączenie wyjść (OE) musi być w stanie niskim, żeby wyjścia działały. QH' przekazuje bity do drugiego 595, więc można je łączyć w łańcuch.

Na shieldzie silników trzyma osiem bitów kierunku dla czterech silników, ustawianych przez bibliotekę `AFMotor` na pinach 8, 4 i 12.
