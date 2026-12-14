<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **controle remoto IR** é um pequeno controle de mão com 21 teclas. Uma pilha de botão por dentro o alimenta, e um LED infravermelho na ponta envia a luz. Fica na Bancada ao lado da protoboard, sem nada para ligar.

Mantenha uma tecla pressionada durante uma Execução e o controle envia a **mensagem IR** dessa tecla no código NEC. A mensagem leva a Configuração **Endereço** do controle (0, a menos que você mude) e o comando da tecla. Continue segurando e ele envia um curto código de repetição a cada 108 ms, até você soltar. Todo receptor IR que não está coberto o ouve.

Você pode clicar ou tocar nas teclas, ou usar o teclado enquanto o controle está selecionado. Os dígitos vão de 0 a 9, e as outras teclas têm letras: passe o mouse sobre uma tecla para ver o atalho.

Cada tecla envia seu próprio número de comando, igual a um controle comum de kit. Power é 0x45, Mode 0x46 e Mute 0x47. Volume down é 0x44, Up 0x40 e Volume up 0x43. Left é 0x07, OK 0x15 e Right 0x09. Down é 0x19 e Back 0x0D. Os dígitos são 0 = 0x16, 1 = 0x0C, 2 = 0x18, 3 = 0x5E, 4 = 0x08, 5 = 0x1C, 6 = 0x5A, 7 = 0x42, 8 = 0x52 e 9 = 0x4A.

Use para escolher cores numa lâmpada, guiar um robô ou navegar por um menu numa tela.
