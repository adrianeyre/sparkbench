# Declaração de Acessibilidade

_Última revisão: dezembro de 2026_

## Situação de conformidade

O Sparkbench foi criado para atender às **Diretrizes de Acessibilidade para Conteúdo Web (WCAG) 2.2 no Nível AA**.

## O que fizemos

- **Acesso pelo teclado**: todos os controles, menus e diálogos funcionam só com o teclado, com um contorno de foco claro que nunca fica escondido atrás de outro conteúdo. Um link "Ir para a Bancada" abre cada página.
- **A Bancada 3D**: você pode posicionar, selecionar, mover e ligar componentes pelo teclado, e as peças do circuito são listadas ao lado da Bancada, então nada depende de mouse nem de arrastar. Uma vista de esquema mostra o mesmo circuito em 2D.
- **Leitores de tela**: cada página tem seu próprio título, um único título principal e marcos rotulados; cada controle tem um nome, e mudanças como resultados da simulação, erros e trabalho salvo são anunciadas assim que acontecem.
- **Cor e contraste**: o texto tem pelo menos 4,5:1 de contraste com o fundo, e os controles, ícones e contornos de foco pelo menos 3:1, tanto nos temas claros quanto nos escuros. Nada é indicado apenas pela cor.
- **Temas**: o Sparkbench segue a configuração clara ou escura do seu dispositivo e respeita os Temas de Alto Contraste do Windows.
- **Movimento**: as animações são curtas e são desativadas quando o dispositivo pede movimento reduzido.
- **Zoom e reorganização**: as páginas se reorganizam em telas estreitas e com zoom de 400%, e o espaçamento do texto pode ser alterado sem perder conteúdo.
- **Tamanho dos alvos**: todo controle tem pelo menos 24 por 24 pixels, e pelo menos 44 por 44 em telas sensíveis ao toque.
- **Idiomas**: o idioma da página é definido para os leitores de tela e acompanha a sua escolha entre inglês, alemão, francês, espanhol, português (Brasil), italiano, holandês, polonês, turco, indonésio, sueco, dinamarquês, norueguês (bokmål) e galês.
- **Verificação automática**: cada seção e diálogo é verificado com o mecanismo de acessibilidade axe-core, segundo as WCAG 2.2 A e AA, em modo claro e escuro, pelos testes de ponta a ponta, e o uso do teclado é verificado em um navegador real.

## Limitações conhecidas

- A Bancada 3D precisa de um navegador com WebGPU ou WebGL 2. Sem isso, a Bancada avisa, e as lições, os quizzes e a biblioteca continuam funcionando.
- A cena 3D em si é uma imagem para os leitores de tela: o que há nela é lido a partir da lista de componentes, do painel de propriedades e do esquema.

## Comentários

Se algo for difícil de usar, por favor [abra uma issue no GitHub](https://github.com/adrianeyre/sparkbench/issues) dizendo o que você estava tentando fazer, e com qual navegador e tecnologia assistiva. Nosso objetivo é responder em até 5 dias úteis.
