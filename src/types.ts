export type Categoria = {
  id: string;
  nome: string;
  emoji: string;
  cor: string;
};

export type Tarefa = {
  id: string;
  categoriaId: string;
  texto: string;
  importante: boolean;
  feita: boolean;
  criadaEm: number;
};
