# ECONEX — Guia funcional do Simulador de Inflação

**Objetivo:** orientar a construção de um simulador interativo no site do ECONEX. O simulador não é um gráfico estático: a pessoa altera valores em controles (slider, campos numéricos ou botões) e vê imediatamente como a inflação muda o poder de compra ou o preço futuro.

Este documento é uma especificação funcional e matemática. Não é um código pronto; serve como roteiro para implementar em JavaScript, HTML e CSS.

---

## 1. Primeiro, defina o que o usuário está simulando

Não misture perguntas diferentes na mesma conta. O ECONEX pode oferecer três modos:

### Modo A — Quanto um preço pode virar no futuro?
A pessoa informa:
- preço atual (R$);
- taxa de inflação anual hipotética (%);
- período (meses ou anos).

Resultado: preço futuro estimado para manter o mesmo poder de compra.

### Modo B — Quanto o dinheiro perde de poder de compra?
A pessoa informa:
- valor que possui hoje (R$);
- inflação acumulada no período (%), ou uma taxa anual e um prazo.

Resultado: quanto esse dinheiro compra em valores de hoje, após a inflação.

### Modo C — Qual foi a inflação acumulada em um período histórico?
A pessoa escolhe mês inicial e final. O sistema usa a sequência de IPCA mensal da base oficial do ECONEX e calcula a inflação composta do intervalo.

**Recomendação:** comece pelo Modo A e pelo Modo C. Eles são intuitivos e aproveitam diretamente a base histórica do IPCA.

---

## 2. Fórmulas que devem orientar o simulador

### 2.1 Atualização de preço por uma taxa anual constante

Se `P0` é o preço atual, `i` é a inflação anual em formato decimal e `n` é o número de anos:

`Preço futuro = P0 × (1 + i)^n`

Exemplo ilustrativo: preço de R$ 100, inflação hipotética de 5% ao ano, por 3 anos:

`100 × (1,05)^3 = R$ 115,76` (aproximadamente).

Não apresente esse resultado como previsão. É uma simulação baseada na taxa escolhida pelo usuário.

### 2.2 Converter taxa anual em taxa mensal equivalente

Quando o usuário informa uma taxa anual efetiva e o simulador precisa trabalhar mês a mês:

`Taxa mensal equivalente = (1 + taxa anual)^(1/12) − 1`

A taxa anual deve ser convertida para decimal antes do cálculo. Exemplo: 5% = 0,05.

**Não** divida simplesmente 5% por 12 se a intenção for preservar equivalência composta. Dividir por 12 é uma aproximação linear, não a taxa mensal efetiva equivalente.

### 2.3 Usar uma inflação mensal diferente em cada mês (IPCA histórico)

Para uma sequência de taxas mensais `m1, m2, ..., mk`, em decimal:

`Fator acumulado = (1 + m1) × (1 + m2) × ... × (1 + mk)`

`Inflação acumulada (%) = (Fator acumulado − 1) × 100`

`Preço atualizado = Preço inicial × Fator acumulado`

Não some as taxas mensais. A inflação acumulada é composta.

### 2.4 Poder de compra de um valor nominal

Se a inflação acumulada do período for `I` em decimal:

`Poder de compra em reais do início = Valor nominal final ÷ (1 + I)`

Exemplo: se a inflação acumulada foi 20%, R$ 120 ao final equivalem ao poder de compra de R$ 100 no início.

Outra forma útil de comunicar a perda percentual do poder de compra de uma quantia fixa:

`Perda de poder de compra (%) = [1 − 1/(1 + I)] × 100`

Explique na interface se o resultado representa preço corrigido ou poder de compra; são leituras diferentes.

---

## 3. Controles de interface recomendados

- **Valor inicial (R$):** campo numérico com máscara monetária brasileira.
- **Taxa anual (%):** slider acompanhado de campo numérico; ambos devem permanecer sincronizados.
- **Prazo:** slider em meses ou anos. Se usar meses, mostre também o equivalente em anos.
- **Modo de cálculo:** seletor entre taxa hipotética constante e IPCA histórico.
- **Período histórico:** seletores de mês/ano inicial e final, habilitados apenas no modo histórico.
- **Botão “Restaurar”:** retorna aos valores padrão.
- **Resultado principal:** destaque o preço futuro ou o poder de compra.
- **Texto explicativo:** informe a taxa, o prazo, o método e a natureza estimada ou histórica do resultado.

Use limites razoáveis nos controles para evitar números absurdos ou entradas negativas. Permita digitação direta para acessibilidade; o slider não deve ser o único meio de entrada.

---

## 4. Como conectar a base IPCA do ECONEX ao simulador

Arquivo: `ECONEX_IPCA_2006_2026_BASE.xlsx`, aba `IPCA`.

Colunas disponíveis:
- `Data`
- `Ano`
- `Mês`
- `IPCA mensal (%)`
- `IPCA acumulado no ano (%)`
- `IPCA acumulado em 12 meses (%)`
- `País`
- `Fonte`

### Regras importantes
1. Para acumular um intervalo histórico personalizado, use **IPCA mensal (%)**.
2. Converta cada percentual para decimal antes de compor: `taxaDecimal = taxaPercentual / 100`.
3. Não multiplique os acumulados anuais ou de 12 meses entre si.
4. Não some taxas mensais.
5. A base disponível termina em outubro de 2026. Não invente novembro ou dezembro de 2026; mostre “dados disponíveis até outubro de 2026”.
6. O IPCA é um índice de inflação ao consumidor. Não o apresente como índice específico de aluguel, construção ou preço de um produto individual.

### Exemplo de fluxo lógico
1. Usuário seleciona início e fim.
2. Aplicação filtra os meses dentro do intervalo escolhido.
3. Verifica se todos os meses esperados estão presentes.
4. Converte os percentuais mensais em fatores `(1 + taxa)`.
5. Multiplica os fatores.
6. Calcula a inflação acumulada e atualiza o preço.
7. Exibe o intervalo usado e a data de atualização da base.

---

## 5. Como organizar a lógica em JavaScript

Separe a lógica matemática da interface. Recomenda-se criar funções puras, por exemplo:

- `calcularValorFuturo(valorInicial, taxaAnual, meses)`
- `converterTaxaAnualParaMensal(taxaAnual)`
- `calcularInflacaoAcumulada(taxasMensais)`
- `atualizarPoderCompra(valorNominal, inflacaoAcumulada)`
- `validarPeriodo(periodoInicial, periodoFinal, mesesDisponiveis)`

Boas práticas:
- Trabalhe internamente com números, não com strings formatadas como `R$ 1.234,56`.
- Converta a entrada percentual para decimal uma única vez.
- Faça validação para `NaN`, valores vazios, taxa menor que -100%, prazo negativo e início posterior ao fim.
- Arredonde apenas na apresentação; preserve precisão durante os cálculos.
- Formate a saída com `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`.
- Use `Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 2 })` para percentuais quando a taxa já estiver em decimal.
- Atualize os resultados quando o controle mudar, sem exigir recarregar a página.
- Se a base IPCA for carregada como JSON, valide o formato e a presença de cada mês antes de calcular.

---

## 6. Cenários que agregam valor ao ECONEX

### Cenário 1 — “Quanto R$ 500 de hoje podem representar?”
Preço inicial: R$ 500. Taxa anual hipotética escolhida pelo usuário. Prazo selecionável. Mostre o valor futuro estimado e o acréscimo nominal.

### Cenário 2 — “Quanto meu dinheiro compra depois?”
Valor nominal futuro fixo. Taxa e prazo selecionáveis. Mostre o poder de compra equivalente no início e a perda percentual estimada.

### Cenário 3 — “Como o IPCA mudou entre dois meses?”
Usuário escolhe datas. Mostre inflação acumulada composta, preço inicial corrigido e período exato usado.

### Cenário 4 — “E se a inflação for maior ou menor?”
Permita comparar três cenários hipotéticos (baixo, central e alto), claramente identificados como hipóteses do usuário ou parâmetros editoriais do ECONEX — nunca como previsões oficiais.

---

## 7. Como apresentar os resultados sem induzir ao erro

- Use a palavra **simulação** para taxas hipotéticas.
- Use **histórico do IPCA** quando o cálculo vier dos dados oficiais.
- Mostre sempre período, taxa e método.
- Não chame uma taxa escolhida pelo usuário de “inflação prevista”.
- Não confunda inflação acumulada com soma de percentuais.
- Não prometa que o preço real de um produto específico subirá exatamente igual ao IPCA.
- Se o intervalo cruzar meses ausentes, bloqueie o cálculo ou explique claramente a lacuna.
- Se o usuário escolher prazo de 18 meses e uma taxa anual, aplique a taxa mensal equivalente por 18 períodos, ou use potência fracionária equivalente; documente a convenção.

---

## 8. Testes de aceitação antes de publicar

1. Taxa de 0% deve manter o valor inicial.
2. Prazo de 0 mês deve manter o valor inicial.
3. Taxa positiva e prazo positivo devem elevar o preço futuro.
4. Uma inflação mensal de 1% por dois meses deve acumular `1,01 × 1,01 − 1 = 2,01%`, não 2,00%.
5. O cálculo de um único mês deve reproduzir exatamente a taxa daquele mês (antes do arredondamento).
6. O intervalo de janeiro a dezembro deve incluir exatamente os 12 meses.
7. O intervalo inicial igual ao final deve incluir um único mês, se essa for a regra escolhida.
8. O simulador deve avisar quando o período ultrapassar os dados disponíveis.
9. Digitar um valor e mover o slider devem produzir o mesmo resultado.
10. Testar valores grandes, decimais, campo vazio e taxa inválida.

---

## 9. Decisão recomendada para a primeira versão

Entregue primeiro uma versão enxuta:
- modo de taxa anual hipotética;
- valor inicial;
- taxa anual;
- prazo;
- resultado atualizado em tempo real;
- explicação curta da fórmula.

Na segunda versão, conecte o histórico mensal do IPCA para permitir simulação com inflação observada entre datas. Assim o ECONEX separa claramente **cenário hipotético** de **histórico oficial**.

**Nota de escopo:** este simulador é educativo. Ele demonstra o efeito matemático da inflação e não constitui previsão econômica nem recomendação financeira.
