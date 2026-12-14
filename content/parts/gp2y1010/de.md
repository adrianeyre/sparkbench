<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **GP2Y1010** ist ein günstiger optischer Staubsensor in einer schwarzen Box mit einem Loch hindurch. Darin leuchtet eine Infrarot-LED quer durch das Loch, und ein schräg sitzender Lichtsensor fängt das Licht auf, das der Staub zu ihm hin streut: Je mehr Staub, desto höher die Spannung an Vo.

Die LED muss blitzen: Lege LED auf low, warte 0,28 ms, lies Vo mit analogRead und lass LED dann wieder auf high, etwa alle 10 ms. Vo liegt bei sauberer Luft bei etwa 0,9 V und steigt um etwa 0,5 V für je 0,1 mg/m³ Staub. Er braucht einen 150-Ω-Widerstand und einen 220-µF-Kondensator an der Versorgung seiner LED (V-LED), die die üblichen Adapterplatinen schon haben.

Er passt zu Staubalarmen und Steuerungen für Luftreiniger.
