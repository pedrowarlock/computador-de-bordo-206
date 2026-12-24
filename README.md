# PSA VAN 206

Ferramenta inicial para organizar e analisar **capturas offline** do barramento
VAN em um Peugeot 206 2004.

## Simulador do computador de bordo

Há um protótipo visual de três linhas com dimensões de tela configuradas para
116 × 39,5 mm, navegação entre páginas e valores ajustáveis de demonstração.
O LCD renderiza os textos usando o atlas de glifos `sprite-textos.png`. O mapa
inclui letras, números, pontuação, acentos e símbolos; os glifos são coloridos
com a cor atual do LCD. Os ícones de radar/distância e combustível, o carro e
os dois símbolos diagonais usados para indicar as quatro portas também vêm
desse atlas. O workflow do GitHub Pages publica a imagem junto ao simulador.
O botão da haste inicia na tela da data e alterna entre data, autonomia,
odômetro, consumo médio, consumo instantâneo e velocidade média. A data usa o
formato DD-MM-AA; a hora fica no cabeçalho sem zero à esquerda (por exemplo,
8:30). A temperatura externa permanece na tela. O rótulo da tela
selecionada fica no alto à esquerda, ao lado do relógio; as abas visuais estão
comentadas no HTML, mas a navegação pelas telas continua ativa. O LCD segue a
hierarquia de três linhas: relógio e rótulo grandes no alto; leitura principal
e temperatura grandes na linha inferior. Os ícones da autonomia, do
odômetro e da velocidade média
reproduzem os exemplos enviados. O consumo instantâneo mostra traços abaixo de
30 km/h. A unidade de consumo inicia em km/L e pode ser alternada para L/100 km,
usando a conversão matemática entre as unidades. Os dados são fictícios e ainda
não vêm do Arduino ou do veículo.
Os controles de rádio permitem ativar FM ou AM, escolher um dos nove bancos
(FM1–FM9 ou AM1–AM9), selecionar as seis memórias M1–M6 e ajustar a
frequência. As frequências demonstrativas das memórias são compartilhadas
entre os bancos. A faixa vai de 87,5 a 108,0 MHz em FM e de 530 a 1700 kHz em
AM. Escolher uma memória sintoniza sua frequência demonstrativa; ajustar a
frequência pelos botões `<<`/`>>` limpa a indicação da memória. O botão RDS mostra ou
oculta o indicador ao lado da memória no LCD. M1 em FM usa 104,10 MHz, como na
referência visual. A roda multimídia percorre M1–M6 e abre uma lista temporária
com as seis frequências da banda e banco ativos; a memória sintonizada fica
destacada. Os comandos cima/baixo abrem o menu e sintonizam a memória
selecionada; enquanto aberto, navegam pelas seis opções. O menu fecha três
segundos após o último comando da roda. Abaixo da chave multimídia, o card do
RD4 reúne liga/desliga, SRC, Play/Pausar, FM/AM, bancos, memórias
M1–M6, RDS, `<<`/`>>`, botões de estação cima/baixo e volume `+`/`−`. Os
controles de estação e volume do RD4 também estão disponíveis na chave
multimídia, assim como os botões `<<`/`>>` para buscar frequências ou avançar
faixas. O SRC alterna entre rádio e CD; com o CD selecionado,
Play inicia na faixa 1 e `<<`/`>>` avançam ou retrocedem as faixas. Durante a
reprodução, o LCD alterna entre os dois sprites do disco a cada meio segundo
para simular o giro; pausado, mantém o sprite estático. O tempo avança enquanto
toca e é preservado na pausa. Ao desligar o sistema, a reprodução é pausada e
os indicadores de rádio/CD desaparecem do LCD. Os botões de volume ajustam um
nível demonstrativo de 0 a 16 e exibem a barra no LCD por três segundos; não há
áudio real. Com o rádio ligado, o botão da chave de seta continua alternando
as telas do computador; a frequência e a banda/memória do rádio permanecem
visíveis enquanto os dados da tela selecionada mudam.

Abra `index.html` no navegador ou sirva a raiz do repositório:

```sh
python3 -m http.server 8000
```

Depois acesse `http://localhost:8000`. A dimensão é uma referência visual em
CSS; o tamanho físico e a resolução dependem do painel LCD escolhido. Em telas
largas, o painel de dados tem rolagem própria; em telas menores, a página rola
normalmente para manter os controles acessíveis.

### Publicar o simulador no GitHub Pages

O workflow `.github/workflows/deploy-pages.yml` publica `index.html` na raiz
do site e os arquivos necessários do simulador em `display/`, automaticamente
em cada push para `main` ou quando iniciado manualmente pela aba Actions. Nas
configurações do repositório, selecione **Settings > Pages > Build and
deployment > Source: GitHub Actions**. Depois da publicação, o simulador ficará
disponível diretamente em
`https://pedrowarlock.github.io/computador-de-bordo-206/`.

O Pages hospeda apenas o simulador estático; a ferramenta Python de análise
continua sendo executada localmente. Os caminhos relativos dos scripts, estilos
e imagens permitem que o `index.html` da raiz carregue o simulador hospedado em
`display/`, sem alterar a URL principal do GitHub Pages.

O protótipo também pode percorrer as 94 mensagens da tabela 524 do
[catálogo PSA VAN](https://github.com/morcibacsi/psa_van_bus_packet_descriptions/blob/master/data/524.json),
mantendo cada uma na tela por 5 segundos. A lista inclui estados informativos e
mensagens de equipamentos/modelos distintos; não significa que todas sejam
suportadas pelo Peugeot 206 2004. Os controles de mensagens de alerta ficam
abaixo do card RD4, junto à coluna do LCD.

As mensagens são exibidas em português e centralizadas numa sobreposição que
permanece dentro da área do LCD. Quatro controles on/off definem o estado
demonstrativo das portas; durante o alerta de porta aberta, a ilustração em
pixel art combina as portas selecionadas, inclusive quando várias estão
abertas. A tabela 524 não identifica quais portas estão abertas, então esses
estados não representam o estado real do veículo. Os dois símbolos diagonais
do atlas `sprite-textos.png` são posicionados nos lados correspondentes do carro.
O botão “Exibir porta aberta” mostra o alerta imediatamente por 5 segundos
somente quando pelo menos uma porta está aberta; sem portas abertas, o alerta
não é iniciado. Se a sequência estiver em andamento, ela é interrompida quando
o alerta é iniciado.

O mock apresenta dois botões junto ao LCD. Segure `SET` por três segundos para
entrar no menu; a opção selecionada aparece na linha superior, no lugar do
relógio, no mesmo tamanho do texto dessa linha, e as linhas inferiores ficam
vazias. `SET` percorre
idioma, unidade de velocidade (km/h ou mph), unidade de temperatura (°C ou °F),
formato da hora (24h ou 12h), unidade de consumo e contraste. `ADJ` altera a
opção selecionada; as opções de configuração piscam como campos únicos. Depois
do contraste, `SET` abre a edição de hora e data: o relógio fica no alto à
direita e a data centralizada abaixo, sem as demais informações. `SET` percorre
hora, minutos, ano, mês e dia; `ADJ` altera o campo selecionado, que pisca na
própria posição. Depois do dia, `SET` finaliza a edição e retorna à primeira
tela, a da data. Os padrões são português, km/h, °C e 24h; as unidades
selecionadas também alteram os valores de velocidade e temperatura exibidos.
No LCD, a temperatura mostra apenas o valor e o símbolo °; a unidade
selecionada controla a conversão sem exibir C ou F ao lado da leitura.
Fora do menu, `ADJ` não tem efeito. O botão
desenhado na haste da seta avança entre as telas de viagem e sai do modo de
configuração. Segurá-lo por quatro segundos zera as cinco leituras de viagem e
inicia uma calibração simulada: as telas mostram traços até que seus controles
de demonstração recebam novos valores. O reset preserva data, hora, unidades,
contraste e temperatura e não altera um odômetro real. Também preserva a tela
ou opção atualmente selecionada. As abas no LCD indicam a tela selecionada e
permitem escolhê-la diretamente.

O manual do [Peugeot 206 2004](https://www.carmanualsonline.info/peugeot-206-2004-owners-manual)
e o do [Peugeot 207 2007](https://www.carmanualsonline.info/peugeot-207-2007-owners-manual)
serviram como referências de funções e comandos do computador de bordo. A
disponibilidade exata varia por versão, motorização, mercado e unidade de
display. O protocolo de comunicação com o LCD e os sinais do carro ainda não
foram definidos.

### Ajude o projeto

O simulador inclui um QR Code Pix para apoiar o desenvolvimento do computador
de bordo para Peugeot 206 e 207. O payload está em
`display/assets/pix-payload.txt` e a imagem QR em
`display/assets/pix-support.svg`. Para regenerar a imagem, instale a dependência
opcional com `pip install -e ".[qr-generation]"` e execute
`python3 scripts/generate_pix_qr.py`.

### Comentários persistentes

O formulário aceita comentários sem login, com nome, mensagem e foto de perfil
opcional; quando uma foto não é enviada, a interface usa um avatar padrão local.
Como o GitHub Pages não armazena dados, os comentários e as fotos usam um projeto
Supabase. Para ativar o serviço:

1. Crie um projeto Supabase e execute `supabase/schema.sql` no SQL Editor. Se os
   comentários já estiverem ativos, execute o arquivo novamente para adicionar
   suporte a avatares, respostas, curtidas e paginação.
2. Preencha a URL do projeto e a chave pública `anon`/`publishable` em
   `display/comments-config.js`.
3. Publique novamente o site.

Não use a chave `service_role` no site. Os comentários ficam públicos; a tabela
permite leitura e envio anônimo, mas não edição ou remoção pelos visitantes.
As fotos também são públicas, limitadas a PNG, JPG ou WebP de até 2 MB. O nome e
o caminho da foto são lembrados em cookies nesse navegador por um ano; o arquivo
fica no Storage do Supabase. O responsável pode moderar os comentários pelo
painel Supabase. Comentários principais são exibidos 15 por página, ordenados
por curtidas e data; respostas são limitadas a um nível, mostram três itens e
podem ser expandidas. Curtidas anônimas podem ser desfeitas e são lembradas por
navegador; limpar os dados locais ou trocar de navegador permite votar novamente.
Há limites de tamanho; para uma página pública com muito tráfego, pode ser
necessário acrescentar proteção contra spam e abuso de uploads.

## Escopo e segurança

Este projeto começa como analisador passivo de arquivos JSON Lines. Não se
conecta ao veículo, não transmite quadros nem executa comandos. Faça testes
somente com capturas obtidas de forma autorizada e sem comprometer sistemas
essenciais do veículo.

O formato de entrada é um objeto JSON por linha:

```json
{"timestamp":"2026-12-22T12:00:00Z","identifier":"0x123","data":"01 A0 FF"}
```

`timestamp` e `identifier` devem ser strings não vazias; `data` deve ser uma
string hexadecimal (espaços entre bytes são aceitos).

## Uso

Com Python 3.10 ou superior, a partir da raiz:

```sh
python -m psa_van206 caminho/para/captura.jsonl
```

O comando valida o arquivo e mostra a quantidade de quadros por identificador.
Não há decodificação de sinais nesta etapa.

## Referências públicas

- [psa_van_bus_packet_descriptions](https://github.com/morcibacsi/psa_van_bus_packet_descriptions) — descrições de pacotes; o autor informa que a maioria foi estudada em um Peugeot 307 e pode se aplicar a modelos como o 206.
- [van-bus](https://github.com/dwery/van-bus) — ferramentas e pesquisa sobre o barramento VAN, incluindo parser de capturas.
- [PSAVanCanBridgeHW](https://github.com/morcibacsi/PSAVanCanBridgeHW) — projeto de hardware de ponte VAN–CAN para veículos PSA; listado como referência, sem integração neste projeto.
- [PSA-VAN-bus-mileage-reader](https://github.com/morcibacsi/PSA-VAN-bus-mileage-reader) — leitor específico de quilometragem. Não é necessário para este analisador e não será integrado; alterações ou manipulações de odômetro ficam fora do escopo.

Compatibilidade das descrições e capturas deve ser verificada para o ano,
configuração e equipamentos do veículo.

## Desenvolvimento

```sh
python -m unittest discover -s tests
```
