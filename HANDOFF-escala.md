# HANDOFF — Escala Compliance Pro (sessão Claude "escala-compliance-pro")

Estado em 02/12/2026. Tudo está no GitHub (repo `pedrohagahss/escala-compliance-pro`); nada pendente de push.

## O que foi feito

- **Escala Inicial definida em reunião** gravada no código: `src/data/escalaDefinida.json` (base: Proposta 1 editada na reunião). Vigência a partir de **sáb 21/11/2026**, que é a **S3** do ciclo (âncora S1 = 02/11/2026, em `src/utils/realCalendar.ts`).
- **Sábado formal:** 08:00–17:00 com 1h de almoço; a liderança pode liberar mais cedo conforme o movimento. Sábados curtos da Filial (08–13) e o estágio não mudam.
- **Winona + João Alexandre** (folgas vinculadas): S1 Qui · S2 Qui · S3 Sáb · S4 Seg (fim de semana prolongado Sáb S3 + Dom + Seg S4). Uma correção anterior estava errada e foi substituída.
- **Jorginho é vendedor da Matriz** (Mesa Pátio 5, `VEND-L1-5`). Marcos Ant. fica na `VEND-L1-6`. **A Filial fica sem vendedor externo** por decisão do Pedro: setor `L2-VENDAS-EXT` com mínimo 0, sem alarme, fora da impressão por setor. Sem rodízio de cobertura por ora.
- **Interface:**
  - menu lateral retrátil;
  - removidos o Chat IA, os botões de "equilibrar" / "fechar soma das 4 semanas", o "Folga 5x2 (arrastar)" e os filtros duplicados;
  - semana e dia na mesma linha;
  - título da loja girado na lateral da grade;
  - faixa no topo com o horário das lojas (editável) e um minimapa da equipe.
- **Correção do "não salva":** a escala do navegador só é substituída pela do código quando a do código é mais nova (campo `createdAt`). Antes ela era sobrescrita a cada abertura da página.
- **Página do time somente leitura:** <https://pedrohagahss.github.io/escala-compliance-pro/#equipe> (`src/components/TeamPublishedView.tsx` + roteamento por hash em `src/main.tsx`). Usa só a escala gravada no código; não tem edição; funciona no celular.
- **Impressão:** mantida a impressão por setor / calendário / individual feita pelo Antigravity (`src/components/PrintScheduleModal.tsx`).
- **Vídeo explicativo narrado (pt-BR):** `entregas/escala-inicial-explicativa.mp4`. **Está desatualizado:** ainda mostra a correção errada da Winona e o rodízio da Filial. Folhas impressas: `entregas/calendario-folgas-21-11-a-31-12.pdf` e `entregas/escala-por-setor.pdf`.

## O que ficou pronto

- Branch `claude/quirky-babbage-0ys9al` = `7738dff` (página `#equipe`). O `main` foi atualizado com essa mesma versão e o site (`gh-pages`) publicado em 20/11.
- Depois disso, o `main` avançou sem esta sessão: `d183315` "Escala oficial: Adriane x Diana trocam o horário de almoço a partir de 02/12". O `gh-pages` também mudou (`8fc424d`). **Quem continuar deve partir do `main`.**
- Backup local `backup-merge-3fd2a21`: obsoleto e não enviado ao GitHub; pode ser descartado.

## Pendente / próximo passo

1. **Pedidos de troca entre colegas + aprovação da gerência.** Aprovadores: Pedro, Edvania, Igor ou Lorena; qualquer um aprova sozinho, ou decidem em conjunto. Faltam duas respostas do Pedro:
   - (a) onde guardar os pedidos — recomendado: planilha Google + script (Apps Script);
   - (b) identificação — recomendado: nome + PIN de 4 dígitos cadastrado na planilha.
2. **Refazer o vídeo** com a escala atual. A voz pt-BR é gerada offline com piper (`scripts/narracao_video_escala.py`, `scripts/build_video_escala.cjs`); o ambiente "escala-compliance-pro" libera huggingface.co para baixar o modelo de voz.
3. **Pedidos do Pedro ainda não feitos:**
   - organizar o alinhamento dos almoços (posicionar antes/depois de forma dinâmica);
   - deixar a interface mais dinâmica.
4. **Pontos em aberto:**
   - João Pedro passa de 42h na S4 (42h18);
   - Antigravity e Claude não devem publicar ao mesmo tempo — sempre fazer `git pull` do `main` antes de mexer.
