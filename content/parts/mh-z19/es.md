<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **MH-Z19** mide el dióxido de carbono (CO₂) con luz infrarroja (NDIR): el CO₂ absorbe un color del infrarrojo, así que cuanta menos luz de ese color cruza su cámara dorada, más CO₂ hay. Lee de 400 a 5000 ppm. El aire fresco de fuera tiene unas 420 ppm; un aula cargada puede pasar de 1500.

Responde a órdenes de 9 bytes por serie a 9600 baudios (con niveles de 3,3 V, así que funciona con placas de 5 V y de 3,3 V) y también da el nivel por PWM: alto durante 2 ms más 1 ms por cada 5 ppm de cada ciclo de 1004 ms, que se lee con pulseIn. Necesita 5 V y se precalienta durante un minuto más o menos, leyendo 400 ppm hasta entonces. Mantener HD en bajo durante 7 segundos fija el nivel actual como 400 ppm.

Va bien para medidores de CO₂ que avisan a una sala de cuándo abrir una ventana.
