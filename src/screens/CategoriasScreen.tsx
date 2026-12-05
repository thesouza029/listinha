import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AcoesModal } from '../components/AcoesModal';
import { Cabecalho } from '../components/Cabecalho';
import { CategoriaModal } from '../components/CategoriaModal';
import { useDados } from '../store';
import { useTema } from '../theme';
import { Categoria } from '../types';

const ESPACO = 14;
const PADDING = 20;

export function CategoriasScreen({ onAbrir }: { onAbrir: (id: string) => void }) {
  const { c } = useTema();
  const { categorias, tarefas, adicionarCategoria, editarCategoria, excluirCategoria } = useDados();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState<Categoria | null>(null);
  const [menu, setMenu] = useState<Categoria | null>(null);

  // Largura real da área da grade (medida na tela); antes da medição usa a da janela
  const [larguraTela, setLarguraTela] = useState(0);

  // Grade responsiva: 2 colunas no celular, mais no computador.
  // Math.floor + 1px de folga evitam que arredondamentos joguem o 2º card para a linha de baixo.
  const larguraUtil = Math.min(larguraTela || width, 1000) - PADDING * 2;
  const colunas = larguraUtil > 760 ? 4 : larguraUtil > 520 ? 3 : 2;
  const larguraCard = Math.floor((larguraUtil - ESPACO * (colunas - 1)) / colunas) - 1;

  const pendentesTotal = tarefas.filter((t) => !t.feita).length;
  const urgentesTotal = tarefas.filter((t) => !t.feita && t.importante).length;

  const novoTopico = () => {
    setEditando(null);
    setModalAberto(true);
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.centro}>
        <Cabecalho
          titulo="Minhas listas"
          subtitulo={`${pendentesTotal} pendente${pendentesTotal === 1 ? '' : 's'} · ${urgentesTotal} urgente${urgentesTotal === 1 ? '' : 's'}`}
        />

        {/* Botão fixo no topo (fora da rolagem) para criar tópico */}
        <Pressable
          onPress={novoTopico}
          accessibilityLabel="Novo tópico"
          style={({ pressed }) => [
            styles.botaoNovo,
            { backgroundColor: c.primaria, boxShadow: c.sombra, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <Ionicons name="add" size={22} color={c.primariaTexto} />
          <Text style={[styles.botaoNovoTexto, { color: c.primariaTexto }]}>Novo tópico</Text>
        </Pressable>
      </View>

      <ScrollView
        onLayout={(e) => setLarguraTela(e.nativeEvent.layout.width)}
        contentContainerStyle={[styles.centro, styles.grade, { paddingBottom: insets.bottom + 24 }]}
      >
        {categorias.length === 0 && (
          <Text style={[styles.vazio, { color: c.textoSuave }]}>
            Nenhum tópico ainda. Toque em "Novo tópico" para começar.
          </Text>
        )}
        {categorias.map((cat) => {
          const daCat = tarefas.filter((t) => t.categoriaId === cat.id);
          const feitas = daCat.filter((t) => t.feita).length;
          const pendentes = daCat.length - feitas;
          const urgentes = daCat.filter((t) => t.importante && !t.feita).length;
          const progresso = daCat.length ? feitas / daCat.length : 0;

          return (
            <Pressable
              key={cat.id}
              onPress={() => onAbrir(cat.id)}
              onLongPress={() => setMenu(cat)}
              style={({ pressed }) => [
                styles.card,
                {
                  width: larguraCard,
                  backgroundColor: c.card,
                  boxShadow: c.sombra,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                },
              ]}
            >
              <View style={styles.cardTopo}>
                <View style={[styles.emoji, { backgroundColor: cat.cor + '26' }]}>
                  <Text style={{ fontSize: 26 }}>{cat.emoji}</Text>
                </View>
                <Pressable onPress={() => setMenu(cat)} hitSlop={10} accessibilityLabel="Opções do tópico">
                  <Ionicons name="ellipsis-horizontal" size={20} color={c.textoSuave} />
                </Pressable>
              </View>

              <Text style={[styles.nome, { color: c.texto }]} numberOfLines={1}>
                {cat.nome}
              </Text>
              <Text style={[styles.info, { color: c.textoSuave }]}>
                {pendentes} pendente{pendentes === 1 ? '' : 's'}
              </Text>

              <View style={[styles.barra, { backgroundColor: c.fundo }]}>
                <View style={[styles.barraCheia, { width: `${progresso * 100}%`, backgroundColor: cat.cor }]} />
              </View>

              {urgentes > 0 && (
                <View style={[styles.pilula, { backgroundColor: c.urgenteFundo }]}>
                  <Text style={[styles.pilulaTexto, { color: c.urgente }]}>
                    🔥 {urgentes} urgente{urgentes === 1 ? '' : 's'}
                  </Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>

      <CategoriaModal
        visivel={modalAberto}
        inicial={editando}
        onFechar={() => setModalAberto(false)}
        onSalvar={(dados) => (editando ? editarCategoria(editando.id, dados) : adicionarCategoria(dados))}
      />

      <AcoesModal
        visivel={!!menu}
        titulo={menu ? `${menu.emoji} ${menu.nome}` : ''}
        onFechar={() => setMenu(null)}
        acoes={[
          {
            rotulo: 'Editar',
            icone: 'create-outline',
            onPress: () => {
              setEditando(menu);
              setModalAberto(true);
            },
          },
          {
            rotulo: 'Excluir',
            icone: 'trash-outline',
            perigo: true,
            confirmar: `O tópico "${menu?.nome}" e todas as tarefas dele serão apagados.`,
            onPress: () => menu && excluirCategoria(menu.id),
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  centro: { width: '100%', maxWidth: 1000, alignSelf: 'center' },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: ESPACO, paddingHorizontal: PADDING, paddingTop: 8 },
  card: { borderRadius: 26, padding: 16, minHeight: 170 },
  cardTopo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  botaoNovo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginHorizontal: PADDING,
    marginBottom: 8,
    paddingVertical: 14,
    borderRadius: 20,
  },
  botaoNovoTexto: { fontSize: 16, fontWeight: '700' },
  vazio: { width: '100%', textAlign: 'center', fontSize: 15, marginTop: 40 },
  emoji: { width: 52, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  nome: { fontSize: 17, fontWeight: '700' },
  info: { fontSize: 13, marginTop: 2 },
  barra: { height: 6, borderRadius: 3, marginTop: 12, overflow: 'hidden' },
  barraCheia: { height: '100%', borderRadius: 3 },
  pilula: { alignSelf: 'flex-start', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4, marginTop: 10 },
  pilulaTexto: { fontSize: 12, fontWeight: '700' },
});
