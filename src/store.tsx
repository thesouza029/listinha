import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { Categoria, Tarefa } from './types';

const CHAVE = '@listinha/dados/v1';

type Dados = { categorias: Categoria[]; tarefas: Tarefa[] };

const agora = Date.now();
const INICIAL: Dados = {
  categorias: [
    { id: 'escolar', nome: 'Escolar', emoji: '📚', cor: '#6366F1' },
    { id: 'pessoal', nome: 'Pessoal', emoji: '🙋', cor: '#EC4899' },
    { id: 'domestica', nome: 'Doméstica', emoji: '🏠', cor: '#F59E0B' },
  ],
  tarefas: [
    { id: 't1', categoriaId: 'escolar', texto: 'Toque 2x em mim para marcar como urgente ', importante: false, feita: false, criadaEm: agora },
    { id: 't2', categoriaId: 'escolar', texto: 'Segure uma tarefa para editar ou excluir', importante: false, feita: false, criadaEm: agora + 1 },
    { id: 't3', categoriaId: 'domestica', texto: 'Lavar a louça', importante: false, feita: false, criadaEm: agora },
  ],
};

export const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

type DataCtx = Dados & {
  carregado: boolean;
  adicionarCategoria: (dados: Omit<Categoria, 'id'>) => void;
  editarCategoria: (id: string, dados: Omit<Categoria, 'id'>) => void;
  excluirCategoria: (id: string) => void;
  reordenarCategorias: (ids: string[]) => void;
  adicionarTarefa: (categoriaId: string, texto: string) => void;
  editarTarefa: (id: string, texto: string) => void;
  excluirTarefa: (id: string) => void;
  alternarImportante: (id: string) => void;
  alternarFeita: (id: string) => void;
};

const DataContext = createContext<DataCtx | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [dados, setDados] = useState<Dados>(INICIAL);
  const [carregado, setCarregado] = useState(false);

  // Carrega do armazenamento local (AsyncStorage no celular, localStorage na web)
  useEffect(() => {
    AsyncStorage.getItem(CHAVE)
      .then((json) => {
        if (json) setDados(JSON.parse(json));
      })
      .catch(() => {})
      .finally(() => setCarregado(true));
  }, []);

  // Salva sempre que algo muda
  useEffect(() => {
    if (carregado) AsyncStorage.setItem(CHAVE, JSON.stringify(dados)).catch(() => {});
  }, [dados, carregado]);

  const mudarTarefa = (id: string, fn: (t: Tarefa) => Tarefa) =>
    setDados((d) => ({ ...d, tarefas: d.tarefas.map((t) => (t.id === id ? fn(t) : t)) }));

  const valor: DataCtx = {
    ...dados,
    carregado,
    adicionarCategoria: (cat) =>
      setDados((d) => ({ ...d, categorias: [...d.categorias, { ...cat, id: novoId() }] })),
    editarCategoria: (id, cat) =>
      setDados((d) => ({ ...d, categorias: d.categorias.map((c) => (c.id === id ? { ...cat, id } : c)) })),
    excluirCategoria: (id) =>
      setDados((d) => ({
        categorias: d.categorias.filter((c) => c.id !== id),
        tarefas: d.tarefas.filter((t) => t.categoriaId !== id),
      })),
    reordenarCategorias: (ids) =>
      setDados((d) => {
        const porId = new Map(d.categorias.map((categoria) => [categoria.id, categoria]));
        const idsOrdenados = new Set(ids);
        const categoriasOrdenadas = ids
          .map((id) => porId.get(id))
          .filter((categoria): categoria is Categoria => categoria !== undefined);

        return {
          ...d,
          categorias: [...categoriasOrdenadas, ...d.categorias.filter((categoria) => !idsOrdenados.has(categoria.id))],
        };
      }),
    adicionarTarefa: (categoriaId, texto) =>
      setDados((d) => ({
        ...d,
        tarefas: [
          ...d.tarefas,
          { id: novoId(), categoriaId, texto, importante: false, feita: false, criadaEm: Date.now() },
        ],
      })),
    editarTarefa: (id, texto) => mudarTarefa(id, (t) => ({ ...t, texto })),
    excluirTarefa: (id) => setDados((d) => ({ ...d, tarefas: d.tarefas.filter((t) => t.id !== id) })),
    alternarImportante: (id) => mudarTarefa(id, (t) => ({ ...t, importante: !t.importante })),
    alternarFeita: (id) => mudarTarefa(id, (t) => ({ ...t, feita: !t.feita })),
  };

  return <DataContext.Provider value={valor}>{children}</DataContext.Provider>;
}

export function useDados() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useDados precisa estar dentro de DataProvider');
  return ctx;
}
