<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **conversor de nivel** permite que la lógica de 5 V y la de 3,3 V hablen con seguridad. Este tiene cuatro canales, y las señales pueden pasar en ambos sentidos.

Es una pequeña placa con un lado de baja tensión (LV) y uno de alta tensión (HV). Conecta LV a 3,3 V, HV a 5 V y tierra a ambos. Cada canal usa un transistor con una resistencia pull-up en cada lado, así que cada lado reposa a su propia alimentación.

Úsalo siempre que una placa de 5 V y una de 3,3 V deban compartir señales, para que los 5 V nunca lleguen a los pines de 3,3 V.
