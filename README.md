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
O card “Chave de seta” usa a imagem transparente `chave_de_seta.png`; o botão
mapeado na ponta da haste inicia na tela da data e alterna entre data, autonomia,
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
Os controles de rádio permitem selecionar FM1, FM2 ou AM, escolher as seis
memórias M1–M6 e ajustar a frequência. As frequências demonstrativas das
memórias FM são compartilhadas entre FM1 e FM2. `BAND/AST` percorre FM1, FM2 e
AM.
Escolher uma memória sintoniza sua frequência demonstrativa. M1 em FM usa
104,10 MHz, como na referência visual. MAN alterna entre sintonia manual e
busca automática. Com MAN ativo, os comandos cima/baixo e `<<`/`>>` do RD4,
assim como `<<`/`>>` da chave multimídia, avançam FM em passos de 0,2 MHz e AM
em passos de 10 kHz, retornando ao início ou fim da banda nos limites (FM:
87,5–107,9 MHz; AM: 530–1710 kHz). Com MAN desativado, esses mesmos comandos
fazem busca pela próxima ou anterior frequência demonstrativa com sinal,
independente da ordem das memórias; a busca não seleciona M1–M6 e remove o
indicador de memória sintonizada. Durante a busca, o LCD percorre os valores
intermediários antes de parar na estação seguinte ou anterior. No CD,
`<<`/`>>` avançam ou retrocedem as faixas.
MEMO +/− na chave multimídia percorre M1–M6 e abre uma lista temporária com as
frequências da banda ativa; a memória selecionada fica destacada. O menu fecha
três segundos após o último comando MEMO. O card RD4 usa a imagem frontal
`RD4.png`, com volume, liga/desliga, SOURCE, BAND/AST, MAN, RDS, busca, memórias
M1–M6 e seleção de estação mapeados nos botões físicos. SOURCE alterna entre
rádio e CD quando o disco está inserido. RDS e TA são
ativados nos respectivos botões físicos; TA aparece à direita do indicador
RDS no LCD. O botão de energia restaura a última fonte: o rádio retorna à
última estação sintonizada, e o CD inicia automaticamente pela faixa 1. Os
controles da chave multimídia são mapeados sobre a imagem do comando: MEMO +/−
percorre as memórias, SRC fica na extremidade arredondada e as pás `<<`/`>>`
percorrem frequências ou avançam faixas. Com o RD4 desligado, SRC liga o rádio;
ligado, alterna entre rádio e CD. Com o aparelho desligado, memória, busca e
volume ficam desabilitados, mas mantêm o realce visual ao passar o cursor.
O botão redondo com nota musical abre as opções de áudio BASS, TREB, LOUD,
FAD, BAL e AVC. As setas do RD4 ajustam BASS e TREB de −9 a +9, FAD entre
alto-falantes traseiros e dianteiros, BAL entre os lados esquerdo e direito, e
AVC de 0 a 5 para correção automática do volume conforme a velocidade; em LOUD,
as setas alternam ON/OFF e, quando ativo, LOUD aparece no extremo direito da
segunda linha do LCD. O botão de nota avança entre as opções e fecha o menu
depois de AVC. O ajuste aparece na primeira linha, ao lado da barra, sem ocultar
os indicadores do rádio nem os dados das outras linhas; setas triangulares
acima e abaixo da barra indicam o valor selecionado. Os modos de ajuste de áudio
e volume mantêm a altura da primeira linha para não deslocar os indicadores da
segunda. Os ajustes são
demonstrativos e não produzem áudio.
O botão RDS percorre os estados desativado, `RDS` e `(RDS)`; TA continua
independente. O controle de ejeção alterna entre o CD inserido e ejetado,
usando `cd.png` transparente como imagem do rádio durante a ejeção. Ejetar
enquanto o CD está selecionado muda para o rádio; enquanto estiver ejetado,
SOURCE não seleciona o CD. Inserir novamente inicia a reprodução do CD.
O cartão LCD monocromático fica fixo no topo, centralizado, e usa `fundo.png`
como moldura, preservando a proporção do arquivo e a cor do display. Os cards
Chave de seta, Chave multimídia, RD4, Mensagens de alerta e Dados de demonstração
Na disposição inicial, Chave de seta, RD4 e Dados de demonstração ficam na
coluna esquerda; Chave multimídia e Mensagens de alerta ficam na direita. Os
cards podem ser arrastados entre as duas colunas pela alça `::`; cada coluna tem
fluxo vertical independente. Ao arrastar, uma cópia elevada do card acompanha
o ponteiro; com a alça focada, ↑/↓ reorganizam os cards na coluna e ←/→
transferem o card para a outra coluna. As posições e configurações do simulador
(telas, unidades, data/hora, rádio, áudio, volume, CD, portas e valores de
demonstração) são salvas em cookies por um ano. Comentários ocupa a largura das
duas colunas e não pode ser movido. A preferência de tema claro/escuro também é
mantida por um ano.
Os controles de volume `+`/`−` ficam ao lado da imagem, ligados por linhas à
parte traseira das pás. Com o CD selecionado, a reprodução simulada começa
automaticamente na faixa 1; `<<`/`>>` avançam ou retrocedem as faixas. Durante a
reprodução, o LCD alterna entre os dois sprites do disco a cada meio segundo
para simular o giro. Ao desligar o sistema, a reprodução é pausada e os
indicadores de rádio/CD desaparecem do LCD; ao ligar novamente com CD como
última fonte, a reprodução recomeça pela faixa 1. Os botões de volume ajustam um
nível demonstrativo de 0 a 16 e exibem a barra no LCD por três segundos; não há
áudio real. Com o rádio ligado, o botão na ponta da chave de seta continua
alternando as telas do computador; a frequência e a banda/memória do rádio
permanecem visíveis enquanto os dados da tela selecionada mudam.

Abra `index.html` no navegador ou sirva a raiz do repositório:

```sh
python3 -m http.server 8000
```

Depois acesse `http://localhost:8000`. A dimensão é uma referência visual em
CSS; o tamanho físico e a resolução dependem do painel LCD escolhido. Em telas
largas, o painel de dados tem rolagem própria; em telas menores, a página rola
normalmente para manter os controles acessíveis.

### Idioma do site

O seletor de bandeira altera a interface do site sem mudar a preferência de
idioma configurada separadamente no LCD. A escolha explícita fica em um cookie
de um ano; na primeira visita, o simulador usa o primeiro idioma compatível das
preferências do navegador e recorre ao inglês quando não há correspondência.
As traduções estão nos arquivos locais do projeto: nenhum serviço de tradução
externo é chamado e o conteúdo da página não é enviado para tradução.

As opções iniciais usam os países documentados como locais de produção do
Peugeot 206, não uma lista completa de mercados oficiais de venda: inglês
(Reino Unido), galês, gaélico escocês, irlandês, francês, chinês, indonésio,
espanhol (Chile, Argentina e Uruguai), guarani regional da Argentina,
português brasileiro, persa e malaio. O persa define a direção RTL da página.
Os catálogos de galês, gaélico escocês, irlandês e guarani ainda são parciais:
textos sem tradução usam inglês, e o catálogo de guarani também reutiliza
alguns rótulos em espanhol. Os demais catálogos cobrem os principais textos
estáticos e estados do simulador; algumas descrições acessíveis e instruções
menos comuns ainda usam inglês. As mensagens do LCD seguem a preferência
separada do computador de bordo, atualmente português ou inglês. Estados
dinâmicos de comentários e anúncios de movimentação dos cards ainda podem
aparecer em português.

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
suportadas pelo Peugeot 206 2004. O card Mensagens de alerta pode ser movido
entre as colunas e linhas junto com os demais cards do simulador.

As mensagens são exibidas em português e centralizadas numa sobreposição que
permanece dentro da área do LCD. Quatro controles on/off definem o estado
demonstrativo das portas; durante o alerta de porta aberta, a ilustração em
pixel art combina as portas selecionadas, inclusive quando várias estão
abertas. A tabela 524 não identifica quais portas estão abertas, então esses
estados não representam o estado real do veículo. Os símbolos diagonais das
portas são extraídos do atlas `sprite-textos.png` em tamanho nativo de 14 × 14
pixels e posicionados nos lados correspondentes do carro.
O botão “Exibir porta aberta” mostra o alerta imediatamente por 5 segundos
somente quando pelo menos uma porta está aberta; sem portas abertas, o alerta
não é iniciado. Se a sequência estiver em andamento, ela é interrompida quando
o alerta é iniciado.

Os botões desenhados na moldura do LCD são clicáveis: `SET` fica à esquerda e
`ADJ` à direita. Segure `SET` por três segundos para entrar no menu; a opção
selecionada aparece na linha superior, no lugar do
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

### Apoie o projeto e entre em contato

Ao abrir o site, um banner de apoio mostra a mensagem do projeto e um QR Code
Pix; ele pode ser fechado e reaberto pelo botão flutuante “Ajude o projeto”.
Outro botão flutuante abre uma nova guia do WhatsApp Web para o contato
`+55 21 98487-9369`. O payload Pix está em
`display/assets/pix-payload.txt` e a imagem QR em
`display/assets/pix-support.svg`. Para regenerar a imagem, instale a dependência
opcional com `pip install -e ".[qr-generation]"` e execute
`python3 scripts/generate_pix_qr.py`.

### Comentários persistentes

Visitantes podem comentar sem login informando nome e mensagem. Usuários
conectados têm o nome preenchido pela identidade GitHub e não precisam informar
um nome manualmente. O formulário não aceita imagens: comentários de visitantes
usam um avatar genérico, e os de usuários conectados exibem a foto pública do
perfil GitHub. Como o GitHub Pages não armazena comentários, eles usam um
projeto Supabase. Para ativar o serviço:

1. Crie um projeto Supabase e execute `supabase/schema.sql` no SQL Editor. Se os
   comentários já estiverem ativos, execute o arquivo novamente para adicionar
   suporte a respostas, curtidas e paginação.
2. Preencha a URL do projeto e a chave pública `anon`/`publishable` em
   `display/comments-config.js`.
3. Publique novamente o site.

#### Login GitHub e moderação

Visitantes continuam podendo comentar sem entrar. Para comentar com uma conta,
ou para usar os controles administrativos:

1. Crie uma **GitHub OAuth App** nas configurações de desenvolvedor do GitHub.
   Defina a URL inicial como `https://pedrowarlock.github.io/computador-de-bordo-206/`
   e a callback como
   `https://fcwmhaedeppvuwayzgvh.supabase.co/auth/v1/callback`.
2. No Supabase, habilite **Authentication > Providers > GitHub**, informando o
   Client ID e Client Secret da OAuth App. Em **Authentication > URL
   Configuration**, configure a URL do GitHub Pages como Site URL e permita
   também a URL local de desenvolvimento usada para testes.
3. Execute `supabase/schema.sql` e depois
   `supabase/github-comment-management.sql` no SQL Editor. Essa ordem também
   vale para projetos existentes; os scripts preservam as colunas das views ao
   serem reexecutados.
4. Publique novamente o site. O ícone de usuário ao lado do seletor de idioma
   inicia o login; depois de entrar, a foto do GitHub preenche esse círculo e um
   botão separado permite sair. O botão de tema fica à esquerda da bandeira e
   alterna entre os modos claro e escuro. Sem login, o formulário continua
   disponível como antes.

A conta administrativa é verificada no banco pelo ID numérico imutável do
GitHub da conta `PedroWarlock` (2616950), não pelo nome de usuário informado no
formulário ou por metadados editáveis. Somente essa conta pode fixar comentários
principais e excluir comentários ou respostas. Fixados aparecem antes dos
demais; excluir um comentário principal também remove suas respostas. Os usuários
que entrarem com GitHub têm o nome gravado a partir da identidade OAuth
verificada.

Não use a chave `service_role` no site. Os comentários ficam públicos; a tabela
permite leitura e envio anônimo, mas não edição ou remoção pelos visitantes.
Fotos de perfil vêm do GitHub somente para comentários vinculados a uma sessão
autenticada; imagens antigas enviadas por visitantes não são exibidas, e as
políticas de upload no Storage são removidas pela migração. O responsável pode
moderar os comentários pelo painel Supabase. Comentários principais são exibidos
15 por página, ordenados por curtidas e data; respostas são limitadas a um nível,
mostram três itens e podem ser expandidas. Curtidas anônimas podem ser desfeitas
e são lembradas por navegador; limpar os dados locais ou trocar de navegador
permite votar novamente. Para uma página pública com muito tráfego, pode ser
necessário acrescentar proteção contra spam.

#### Notificações de novos comentários por e-mail

O projeto inclui uma Supabase Edge Function que envia uma notificação para
`pedro.pinheiro000@hotmail.com` quando alguém publica um comentário ou uma
resposta. O envio usa a API do Resend; o texto do comentário e o nome do autor
são enviados a esse provedor para compor o e-mail. A integração só começa a
funcionar depois de configuradas as credenciais e instalados o gatilho e a
função no projeto Supabase:

1. No Resend, crie uma API key e verifique um domínio para o endereço remetente.
   No Supabase, em **Edge Function Secrets**, defina `RESEND_API_KEY`,
   `COMMENT_NOTIFICATION_TO` como `pedro.pinheiro000@hotmail.com` e
   `COMMENT_NOTIFICATION_FROM` como um remetente desse domínio verificado, por
   exemplo `Computador de bordo 206 <avisos@seu-dominio.com>`.
2. Gere um segredo aleatório forte (por exemplo, `openssl rand -hex 32`). No
   SQL Editor do Supabase, execute uma vez, substituindo o placeholder pelo
   segredo gerado:

   ```sql
   select vault.create_secret(
     'https://fcwmhaedeppvuwayzgvh.supabase.co',
     'comment_notification_project_url'
   );
   select vault.create_secret(
     'COLE_AQUI_O_SEGREDO_ALEATORIO',
     'comment_notification_webhook_secret'
   );
   ```

   Adicione o mesmo segredo como `COMMENT_NOTIFICATION_WEBHOOK_SECRET` nos
   **Edge Function Secrets**. Ele autentica as chamadas internas do banco; não
   o coloque no site nem no repositório.
3. Com o Supabase CLI instalado, vincule o projeto e publique a função:

   ```sh
   supabase login
   supabase link --project-ref fcwmhaedeppvuwayzgvh
   supabase functions deploy notify-comment --no-verify-jwt
   ```

4. Execute `supabase/comment-notification-trigger.sql` no SQL Editor para
   habilitar o gatilho assíncrono da tabela de comentários.

O e-mail contém nome, data e texto do comentário e um link para o site. Se uma
notificação falhar, o comentário ainda é salvo; confira os logs da Edge Function
e as respostas recentes em `net._http_response`. O Resend exige um remetente de
domínio verificado. Confira também se o endereço de destino foi digitado
corretamente antes de configurar.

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
