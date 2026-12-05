import Ionicons from '@expo/vector-icons/Ionicons';
import { ComponentRef, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AcoesModal } from '../components/AcoesModal';
import { BotaoRedondo, Cabecalho } from '../components/Cabecalho';
import { TarefaItem } from '../components/TarefaItem';
import { useDados } from '../store';
import { useTema } from '../theme';
import { Tarefa } from '../types';

type Filtro = 'todas' | 'urgentes' | 'pendentes' | 'concluidas';
const FILTROS: { id: Filtro; rotulo: string }[] = [
  { id: 'todas', rotulo: 'Todas' },
  { id: 'urgentes', rotulo: '🔥 Urgentes' },
  { id: 'pendentes', rotulo: 'Pendentes' },
  { id: 'concluidas', rotulo: '✅ Concluídas' },
];

// Regra de cada filtro
const PASSA_NO_FILTRO: Record<Filtro, (t: Tarefa) => boolean> = {
  todas: () => true,
  urgentes: (t) => t.importante,
  pendentes: (t) => !t.feita,
  concluidas: (t) => t.feita,
};

// Mensagem quando o filtro não tem nenhuma tarefa
const VAZIO: Record<Exclude<Filtro, 'todas'>, { emoji: string; titulo: string; texto: string }> = {
  urgentes: { emoji: '😌', titulo: 'Nada urgente por aqui', texto: 'Toque 2x numa tarefa para marcar como urgente.' },
  pendentes: { emoji: '🎉', titulo: 'Tudo em dia!', texto: 'Nenhuma tarefa pendente neste tópico.' },
  concluidas: { emoji: '☑️', titulo: 'Nada concluído ainda', texto: 'Toque na bolinha de uma tarefa para marcá-la como feita.' },
};

// "Hoje", "Ontem" ou a data, igual aos separadores do WhatsApp
function rotuloDia(ms: number) {
  const d = new Date(ms);
  const hoje = new Date();
  const ontem = new Date();
  ontem.setDate(hoje.getDate() - 1);
  if (d.toDateString() === hoje.toDateString()) return 'Hoje';
  if (d.toDateString() === ontem.toDateString()) return 'Ontem';
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

type Props = { categoriaId: string; onVoltar: () => void };

export function TarefasScreen({ categoriaId, onVoltar }: Props) {
  const { c } = useTema();
  const insets = useSafeAreaInsets();
  const {
    categorias,
    tarefas,
    adicionarTarefa,
    editarTarefa,
    excluirTarefa,
    alternarFeita,
    alternarImportante,
  } = useDados();

  const [texto, setTexto] = useState('');
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<Filtro>('todas');
  const [menu, setMenu] = useState<Tarefa | null>(null);
  const lista = useRef<FlatList<Tarefa>>(null);
  const input = useRef<ComponentRef<typeof TextInput>>(null);

  const categoria = categorias.find((k) => k.id === categoriaId);
  if (!categoria) return null;

  const daCategoria = tarefas
    .filter((t) => t.categoriaId === categoriaId)
    .sort((a, b) => a.criadaEm - b.criadaEm);

  const visiveis = daCategoria.filter(PASSA_NO_FILTRO[filtro]);
  const vazio =
    filtro === 'todas'
      ? { emoji: categoria.emoji, titulo: 'Nenhuma tarefa ainda', texto: 'Escreva lá embaixo, como se fosse uma mensagem.' }
      : VAZIO[filtro];

  const pendentes = daCategoria.filter((t) => !t.feita).length;
  const urgentes = daCategoria.filter((t) => t.importante && !t.feita).length;

  const enviar = () => {
    const valor = texto.trim();
    if (!valor) return;
    if (editandoId) {
      editarTarefa(editandoId, valor);
      setEditandoId(null);
    } else {
      adicionarTarefa(categoriaId, valor);
      // tarefa nova não é urgente nem concluída: volta para "Todas" para ela aparecer
      setFiltro((f) => (f === 'urgentes' || f === 'concluidas' ? 'todas' : f));
    }
    setTexto('');
    input.current?.focus();
  };

  const comecarEdicao = (t: Tarefa) => {
    setEditandoId(t.id);
    setTexto(t.texto);
    // espera o menu fechar antes de focar no campo
    setTimeout(() => input.current?.focus(), 500);
  };

  const cancelarEdicao = () => {
    setEditandoId(null);
    setTexto('');
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: c.fundoChat }}
      behavior={Platform.OS === 'web' ? undefined : 'padding'}
    >
      <View style={{ backgroundColor: c.fundo, borderBottomWidth: 1, borderBottomColor: c.borda }}>
        <View style={styles.centro}>
          <Cabecalho
            titulo={`${categoria.emoji} ${categoria.nome}`}
            subtitulo={`${pendentes} pendente${pendentes === 1 ? '' : 's'} · ${urgentes} urgente${urgentes === 1 ? '' : 's'}`}
            esquerda={<BotaoRedondo icone="arrow-back" onPress={onVoltar} rotulo="Voltar" />}
          />
          {/* Rolagem lateral: no celular os 4 filtros não cabem numa linha */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtros}
          >
            {FILTROS.map((f) => {
              const ativo = f.id === filtro;
              return (
                <Pressable
                  key={f.id}
                  onPress={() => setFiltro(f.id)}
                  style={[styles.chip, { backgroundColor: ativo ? categoria.cor : c.card }]}
                >
                  <Text style={[styles.chipTexto, { color: ativo ? '#fff' : c.texto }]}>{f.rotulo}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>

      <FlatList
        ref={lista}
        data={visiveis}
        keyExtractor={(t) => t.id}
        style={{ flex: 1 }}
        contentContainerStyle={[styles.centro, styles.listaConteudo]}
        onContentSizeChange={() => lista.current?.scrollToEnd({ animated: true })}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          daCategoria.length > 0 ? (
            <Text style={[styles.dica, { color: c.textoSuave, backgroundColor: c.card }]}>
              Toque 2x para marcar urgente · {Platform.OS === 'web' ? 'clique direito ou segure' : 'segure'} para
              editar ou excluir
            </Text>
          ) : undefined
        }
        ListEmptyComponent={
          <View style={styles.vazio}>
            <Text style={{ fontSize: 48 }}>{vazio.emoji}</Text>
            <Text style={[styles.vazioTitulo, { color: c.texto }]}>{vazio.titulo}</Text>
            <Text style={[styles.vazioTexto, { color: c.textoSuave }]}>{vazio.texto}</Text>
          </View>
        }
        renderItem={({ item, index }) => {
          const anterior = visiveis[index - 1];
          const novoDia = !anterior || rotuloDia(anterior.criadaEm) !== rotuloDia(item.criadaEm);
          return (
            <>
              {novoDia && (
                <View style={[styles.dia, { backgroundColor: c.card }]}>
                  <Text style={[styles.diaTexto, { color: c.textoSuave }]}>{rotuloDia(item.criadaEm)}</Text>
                </View>
              )}
              <TarefaItem
                tarefa={item}
                onDuploToque={() => alternarImportante(item.id)}
                onAlternarFeita={() => alternarFeita(item.id)}
                onSegurar={() => setMenu(item)}
              />
            </>
          );
        }}
      />

      {/* Barra de digitação estilo WhatsApp */}
      <View style={{ paddingBottom: insets.bottom + 10, paddingTop: 8 }}>
        <View style={[styles.centro, { paddingHorizontal: 12 }]}>
          {editandoId && (
            <View style={[styles.editando, { backgroundColor: c.card, borderLeftColor: categoria.cor }]}>
              <Ionicons name="create-outline" size={16} color={categoria.cor} />
              <Text style={[styles.editandoTexto, { color: c.textoSuave }]}>Editando tarefa</Text>
              <Pressable onPress={cancelarEdicao} hitSlop={10} accessibilityLabel="Cancelar edição">
                <Ionicons name="close" size={20} color={c.textoSuave} />
              </Pressable>
            </View>
          )}
          <View style={styles.barra}>
            <TextInput
              ref={input}
              value={texto}
              onChangeText={setTexto}
              placeholder="Escreva uma tarefa..."
              placeholderTextColor={c.textoSuave}
              onSubmitEditing={enviar}
              submitBehavior="submit"
              returnKeyType="send"
              style={[styles.input, { backgroundColor: c.card, color: c.texto, boxShadow: c.sombra }]}
            />
            <Pressable
              onPress={enviar}
              accessibilityLabel={editandoId ? 'Salvar edição' : 'Adicionar tarefa'}
              style={({ pressed }) => [
                styles.enviar,
                { backgroundColor: c.primaria, opacity: pressed ? 0.8 : 1, transform: [{ scale: pressed ? 0.94 : 1 }] },
              ]}
            >
              <Ionicons name={editandoId ? 'checkmark' : 'send'} size={20} color={c.primariaTexto} />
            </Pressable>
          </View>
        </View>
      </View>

      <AcoesModal
        visivel={!!menu}
        titulo={menu?.texto ?? ''}
        onFechar={() => setMenu(null)}
        acoes={
          menu
            ? [
                { rotulo: 'Editar', icone: 'create-outline', onPress: () => comecarEdicao(menu) },
                {
                  rotulo: menu.importante ? 'Tirar urgência' : 'Marcar como urgente',
                  icone: 'flame-outline',
                  onPress: () => alternarImportante(menu.id),
                },
                {
                  rotulo: menu.feita ? 'Marcar como pendente' : 'Marcar como feita',
                  icone: menu.feita ? 'arrow-undo-outline' : 'checkmark-done-outline',
                  onPress: () => alternarFeita(menu.id),
                },
                {
                  rotulo: 'Excluir',
                  icone: 'trash-outline',
                  perigo: true,
                  confirmar: 'Essa tarefa será apagada.',
                  onPress: () => {
                    if (editandoId === menu.id) cancelarEdicao();
                    excluirTarefa(menu.id);
                  },
                },
              ]
            : []
        }
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  centro: { width: '100%', maxWidth: 760, alignSelf: 'center' },
  filtros: { flexDirection: 'row', gap: 8, paddingHorizontal: 20, paddingBottom: 14 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  chipTexto: { fontSize: 13, fontWeight: '600' },
  listaConteudo: { paddingHorizontal: 14, paddingVertical: 12, flexGrow: 1 },
  dica: {
    alignSelf: 'center',
    fontSize: 12,
    textAlign: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 8,
    overflow: 'hidden',
  },
  dia: { alignSelf: 'center', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10, marginVertical: 8 },
  diaTexto: { fontSize: 12, fontWeight: '600' },
  vazio: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 6 },
  vazioTitulo: { fontSize: 18, fontWeight: '700', marginTop: 8 },
  vazioTexto: { fontSize: 14, textAlign: 'center' },
  editando: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderLeftWidth: 4,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 6,
  },
  editandoTexto: { flex: 1, fontSize: 13, fontWeight: '600' },
  barra: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: { flex: 1, borderRadius: 24, paddingHorizontal: 18, paddingVertical: 13, fontSize: 16 },
  enviar: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
});
