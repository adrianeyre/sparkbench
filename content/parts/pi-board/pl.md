<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Komputer jednopłytkowy w stylu Pi** to mały, ale kompletny komputer zbudowany wokół układu BCM2711. Tutaj po krótkim starcie uruchamia jeden program w Pythonie.

Stoi obok płytki stykowej. Jego piny złącza pracują na 3,3 V i używają numerów BCM, więc GPIO 17 to w kodzie LED(17). Ma też gniazdo USB, które możesz połączyć z gniazdem innej płytki.

Użyj go do uruchamiania Pythona, który steruje diodami LED, przyciskami i silnikami za pomocą biblioteki gpiozero, oraz do rozmowy z płytką z mikrokontrolerem przez USB za pomocą łącza szeregowego.
