<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **relämodul med 4 kanaler** har fyra reläer, vart och ett med en egen ingång. Den låter ett kort koppla lampor, pumpar och andra laster.

Koppla VCC till 5 V, GND till GND och IN1 till IN4 till Ben på kortet. Ingångarna är aktivt låga: sätt ett Ben till LOW så klickar dess relä till. Dess röda LED tänds också.

Varje relä har tre skruvanslutningar. COM är kopplad till NC när reläet är av, och till NO när det är på.

Ingångarna går via optokopplare. Bygeln JD-VCC kopplar reläernas matning till VCC. Ta bort den och driv JD-VCC från en egen 5 V-matning för att hålla reläerna åtskilda från kortet.
