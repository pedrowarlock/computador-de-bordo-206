# PSA VAN 206

Ferramenta inicial para organizar e analisar **capturas offline** do barramento
VAN em um Peugeot 206 2004.

## Simulador do computador de bordo

Há um protótipo visual de três linhas com dimensões de tela configuradas para
116 × 39,5 mm, navegação entre páginas e valores ajustáveis de demonstração.
O botão da haste alterna entre autonomia, odômetro, consumo médio, consumo
instantâneo e velocidade média. Data e hora ficam no cabeçalho e a temperatura
externa permanece na tela. O rótulo da tela selecionada fica no alto à esquerda,
ao lado do relógio; as abas visuais estão comentadas no HTML, mas a navegação
pelas telas continua ativa. O valor principal permanece centralizado na mesma
linha da temperatura, posicionada no canto inferior direito, sem separadores
horizontais. Os ícones da autonomia, do odômetro e da velocidade média
reproduzem os exemplos enviados. O consumo instantâneo mostra traços abaixo de
30 km/h. A unidade de consumo inicia em km/L e pode ser alternada para L/100 km,
usando a conversão matemática entre as unidades. Os dados são fictícios e ainda
não vêm do Arduino ou do veículo.

Abra `display/index.html` no navegador ou sirva a pasta:

```sh
python3 -m http.server 8000 --directory display
```

Depois acesse `http://localhost:8000`. A dimensão é uma referência visual em
CSS; o tamanho físico e a resolução dependem do painel LCD escolhido. Em telas
largas, o painel de dados tem rolagem própria; em telas menores, a página rola
normalmente para manter os controles acessíveis.

### Publicar o simulador no GitHub Pages

O workflow `.github/workflows/deploy-pages.yml` publica o conteúdo de `display/`
automaticamente em cada push para `main` e também pode ser iniciado manualmente
pela aba Actions. Nas configurações do repositório, selecione **Settings >
Pages > Build and deployment > Source: GitHub Actions**. Depois da primeira
publicação, o simulador ficará disponível em
`https://pedrowarlock.github.io/computador-de-bordo-206/`.

O Pages hospeda apenas o simulador estático; a ferramenta Python de análise
continua sendo executada localmente. Os caminhos relativos dos scripts, estilos
e imagens permitem servir o simulador no subcaminho do repositório.

Os textos do LCD, incluindo alertas e abas, usam Pixelated Display se a fonte
estiver instalada no sistema. Ela não é incluída no projeto; sem ela, o
simulador usa a VT323, incluída em `display/assets/fonts` sob a SIL Open Font
License 1.1, e depois Pixelify Sans. Os avisos de licença estão em
`display/assets/fonts/OFL-VT323.txt` e
`display/assets/fonts/OFL-PixelifySans.txt`.

O protótipo também pode percorrer as 94 mensagens da tabela 524 do
[catálogo PSA VAN](https://github.com/morcibacsi/psa_van_bus_packet_descriptions/blob/master/data/524.json),
mantendo cada uma na tela por 5 segundos. A lista inclui estados informativos e
mensagens de equipamentos/modelos distintos; não significa que todas sejam
suportadas pelo Peugeot 206 2004.

As mensagens são exibidas em português e centralizadas numa sobreposição que
permanece dentro da área do LCD. Quatro controles on/off definem o estado
demonstrativo das portas; durante o alerta de porta aberta, a ilustração em
pixel art combina as portas selecionadas, inclusive quando várias estão
abertas. A tabela 524 não identifica quais portas estão abertas, então esses
estados não representam o estado real do veículo. Os quatro sprites podem ser
extraídos novamente da imagem PNG original com
`python3 display/extract_door_icons.py caminho/para/referencia.png` (requer
Pillow).
O botão “Exibir porta aberta” mostra o alerta imediatamente por 5 segundos
somente quando pelo menos uma porta está aberta; sem portas abertas, o alerta
não é iniciado. Se a sequência estiver em andamento, ela é interrompida quando
o alerta é iniciado.

O mock apresenta dois botões junto ao LCD. Segure `SET` por quatro segundos
para entrar no menu; dentro dele, `SET` percorre data, hora, unidades e
contraste, e `ADJ` altera somente a opção selecionada. Fora do menu, `ADJ` não
tem efeito. O botão desenhado na haste da seta avança entre as telas de viagem
e sai do modo de configuração. Segurá-lo por quatro segundos zera as cinco
leituras de viagem e inicia uma calibração simulada: as telas mostram traços
até que seus controles de demonstração recebam novos valores. O reset preserva
data, hora, unidades, contraste e temperatura e não altera um odômetro real.
Também preserva a tela ou opção atualmente selecionada. As abas no LCD indicam
a tela selecionada e permitem escolhê-la diretamente.

O manual do [Peugeot 206 2004](https://www.carmanualsonline.info/peugeot-206-2004-owners-manual)
e o do [Peugeot 207 2007](https://www.carmanualsonline.info/peugeot-207-2007-owners-manual)
serviram como referências de funções e comandos do computador de bordo. A
disponibilidade exata varia por versão, motorização, mercado e unidade de
display. O protocolo de comunicação com o LCD e os sinais do carro ainda não
foram definidos.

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
