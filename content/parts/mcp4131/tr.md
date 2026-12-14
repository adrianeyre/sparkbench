<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP4131**, dijital bir potansiyometredir. P0A'dan P0B'ye bir direnç yolu ve tıpkı bir düğme gibi bu yol boyunca kayan bir silici, P0W vardır. Siliciyi bir el yerine bir kart SPI üzerinden hareket ettirir. 129 konum vardır: 0 siliciyi P0B'ye, 128 ise P0A'ya koyar ve ortadan başlar. Yolun tamamı, parçanın Direnç ayarıyla seçilen 5 kΩ, 10 kΩ, 50 kΩ ya da 100 kΩ'dur.

8 pinli bir çiptir. CS, SCK ve SDI/SDO onun SPI pinleridir; VSS ve VDD onu 1.8 V ile 5.5 V arasında besler. Siliciyi ayarlamak için CS'yi LOW çekin ve iki bayt gönderin: 0x00, sonra konum. Tek bir 0x04 baytı onu bir adım yukarı, 0x08 ise bir adım aşağı hareket ettirir. Yolun uçları VSS ile VDD arasında kalmalıdır.

Düğmeyi bir programın çevirmesi gereken yerlerde kullanın: bir ses kontrolü, bir ekranın kontrastı ya da bir amplifikatörün kazancı.
