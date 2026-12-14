<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **LCD gráfico** mostra 128 por 64 pixels escuros num painel claro com luz de fundo. Seu controlador ST7920 pode conversar por oito fios de dados em paralelo, ou em série por só três.

Para o modo serial, ligue **PSB** a 0 V. Aí **RS** vira a seleção do chip (ALTO para escutar), **R/W** leva os dados e **E** é o relógio. Se PSB ficar solto, o pull-up da placa mantém a tela no modo paralelo e ela ignora os fios seriais.

Alimente com 5 V em VDD e VSS, e acenda a luz de fundo por BLA (+) e BLK (−). A biblioteca U8g2 desenha numa imagem na memória e depois envia tudo de uma vez.

É usado para menus, gráficos e textos grandes e fáceis de ler.
