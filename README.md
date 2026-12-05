# Listinha 📝

Lista de afazeres no estilo "anotar no WhatsApp", feita com **Expo + React Native**.
O mesmo código roda **no navegador (computador)** e **no celular (Android/iOS)**.

## Como funciona

- **Tela 1 – Tópicos:** Escolar, Pessoal, Doméstica (e quantos você quiser criar).
  - Toque num tópico para abrir a lista.
  - `⋯` (ou segurar o card) → editar / excluir o tópico.
  - "Novo tópico" → escolhe nome, ícone e cor.
- **Tela 2 – Tarefas** (visual de conversa):
  - Escreva lá embaixo e envie (Enter ou botão verde) → cria a tarefa.
  - **Toque 2x** na tarefa → marca/desmarca como **🔥 urgente**.
  - Bolinha à esquerda → marca como feita (os ✓✓ ficam azuis).
  - **Segurar** a tarefa (ou **clique direito** no computador) → editar, urgência, feita, excluir.
  - Filtros: Todas / Urgentes / Pendentes.
- Botão ☀️/🌙 no topo alterna **tema claro e escuro**.
- Tudo fica salvo no aparelho (AsyncStorage no celular, localStorage no navegador).

## Rodando

```bash
npm install
npm run web       # abre no navegador do computador
npm start         # mostra um QR code: abra com o app Expo Go no celular
```

## Estrutura

```
App.tsx                      navegação entre as duas telas
src/types.ts                 tipos Categoria e Tarefa
src/store.tsx                dados + CRUD (Context + AsyncStorage)
src/theme.tsx                cores do tema claro/escuro
src/screens/CategoriasScreen.tsx
src/screens/TarefasScreen.tsx
src/components/TarefaItem.tsx     bolha da tarefa (toque duplo)
src/components/CategoriaModal.tsx criar/editar tópico
src/components/AcoesModal.tsx     menu de opções com confirmação
src/components/Cabecalho.tsx      topo da tela + botão de tema
```
