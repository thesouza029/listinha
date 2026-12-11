import Ionicons from '@expo/vector-icons/Ionicons';
import { useLayoutEffect, useRef, useState } from 'react';
import {
  Animated,
  GestureResponderEvent,
  LayoutRectangle,
  PanResponder,
  Pressable,
  ScrollView,
  ScrollViewInstance,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AcoesModal } from '../components/AcoesModal';
import { Cabecalho } from '../components/Cabecalho';
import { CategoriaModal } from '../components/CategoriaModal';
import { useDados } from '../store';
import { useTema } from '../theme';
import { Categoria } from '../types';

const ESPACO = 14;
const PADDING = 20;

type Arrasto = {
  id: string;
  pageX: number;
  pageY: number;
  contentX: number;
  contentY: number;
  scrollY: number;
  movimentosDesdeScroll: number;
};

type CartaoFlutuante = {
  id: string;
  layout: LayoutRectangle;
};

export function CategoriasScreen({ onAbrir }: { onAbrir: (id: string) => void }) {
  const { c } = useTema();
  const {
    categorias,
    tarefas,
    adicionarCategoria,
    editarCategoria,
    excluirCategoria,
    reordenarCategorias,
  } = useDados();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState<Categoria | null>(null);
  const [menu, setMenu] = useState<Categoria | null>(null);
  const [idArrastado, setIdArrastado] = useState<string | null>(null);
  const [ordemDuranteArrasto, setOrdemDuranteArrasto] = useState<string[] | null>(null);
  const [cartaoFlutuante, setCartaoFlutuante] = useState<CartaoFlutuante | null>(null);
  const arrasto = useRef<Arrasto | null>(null);
  const ordemAtual = useRef<string[]>([]);
  const medidas = useRef<Record<string, LayoutRectangle>>({});
  const scrollView = useRef<ScrollViewInstance | null>(null);
  const scrollY = useRef(0);
  const viewport = useRef({ top: 0, bottom: 0, height: 0, contentHeight: 0 });
  const [translacao] = useState(() => new Animated.ValueXY({ x: 0, y: 0 }));

  // Largura real da área da grade (medida na tela); antes da medição usa a da janela
  const [larguraTela, setLarguraTela] = useState(0);

  // Grade responsiva: 2 colunas no celular, mais no computador.
  // Math.floor + 1px de folga evitam que arredondamentos joguem o 2º card para a linha de baixo.
  const larguraUtil = Math.min(larguraTela || width, 1000) - PADDING * 2;
  const colunas = larguraUtil > 760 ? 4 : larguraUtil > 520 ? 3 : 2;
  const larguraCard = Math.floor((larguraUtil - ESPACO * (colunas - 1)) / colunas) - 1;

  const pendentesTotal = tarefas.filter((t) => !t.feita).length;
  const urgentesTotal = tarefas.filter((t) => !t.feita && t.importante).length;

  const categoriasPorId = new Map(categorias.map((categoria) => [categoria.id, categoria]));
  const categoriasExibidas = ordemDuranteArrasto
    ? ordemDuranteArrasto
        .map((id) => categoriasPorId.get(id))
        .filter((categoria): categoria is Categoria => categoria !== undefined)
    : categorias;
  const resumirCategoria = (categoria: Categoria) => {
    const tarefasDaCategoria = tarefas.filter((tarefa) => tarefa.categoriaId === categoria.id);
    const feitas = tarefasDaCategoria.filter((tarefa) => tarefa.feita).length;
    return {
      pendentes: tarefasDaCategoria.length - feitas,
      urgentes: tarefasDaCategoria.filter((tarefa) => tarefa.importante && !tarefa.feita).length,
      progresso: tarefasDaCategoria.length ? feitas / tarefasDaCategoria.length : 0,
    };
  };
  const categoriaFlutuante = cartaoFlutuante ? categoriasPorId.get(cartaoFlutuante.id) : undefined;
  const resumoFlutuante = categoriaFlutuante ? resumirCategoria(categoriaFlutuante) : undefined;

  const novoTopico = () => {
    setEditando(null);
    setModalAberto(true);
  };

  const iniciarArrasto = (categoria: Categoria, evento: GestureResponderEvent) => {
    const layout = medidas.current[categoria.id];
    if (!layout) return;

    const ids = categorias.map((item) => item.id);
    ordemAtual.current = ids;
    arrasto.current = {
      id: categoria.id,
      pageX: evento.nativeEvent.pageX,
      pageY: evento.nativeEvent.pageY,
      contentX: layout.x + evento.nativeEvent.locationX,
      contentY: layout.y + evento.nativeEvent.locationY,
      scrollY: scrollY.current,
      movimentosDesdeScroll: 0,
    };
    translacao.setValue({ x: 0, y: 0 });
    setOrdemDuranteArrasto(ids);
    setIdArrastado(categoria.id);
    setCartaoFlutuante({ id: categoria.id, layout });
  };

  const moverArrastado = (id: string, pageX: number, pageY: number) => {
    const atual = arrasto.current;
    if (!atual || atual.id !== id) return;

    const area = viewport.current;
    const limite = Math.max(0, area.contentHeight - area.height);
    if (pageY < area.top + 56 || pageY > area.bottom - 56) {
      atual.movimentosDesdeScroll += 1;
    } else {
      atual.movimentosDesdeScroll = 0;
    }

    if (atual.movimentosDesdeScroll >= 3) {
      let novoScroll = scrollY.current;
      if (pageY < area.top + 56) novoScroll = Math.max(0, novoScroll - 14);
      else if (pageY > area.bottom - 56) novoScroll = Math.min(limite, novoScroll + 14);

      if (novoScroll !== scrollY.current) {
        scrollY.current = novoScroll;
        scrollView.current?.scrollTo({ y: novoScroll, animated: false });
      }
      atual.movimentosDesdeScroll = 0;
    }

    const deslocamentoX = pageX - atual.pageX;
    const deslocamentoY = pageY - atual.pageY;
    const deslocamentoScroll = scrollY.current - atual.scrollY;
    translacao.setValue({ x: deslocamentoX, y: deslocamentoY + deslocamentoScroll });

    const pontoX = atual.contentX + deslocamentoX;
    const pontoY = atual.contentY + deslocamentoY + deslocamentoScroll;
    let alvo: string | null = null;
    let alvoContido = false;
    let menorDistancia = Number.POSITIVE_INFINITY;

    for (const candidatoId of ordemAtual.current) {
      if (candidatoId === id) continue;
      const retangulo = medidas.current[candidatoId];
      if (!retangulo) continue;

      if (
        pontoX >= retangulo.x &&
        pontoX <= retangulo.x + retangulo.width &&
        pontoY >= retangulo.y &&
        pontoY <= retangulo.y + retangulo.height
      ) {
        alvo = candidatoId;
        alvoContido = true;
        break;
      }

      const distancia = Math.hypot(
        pontoX - (retangulo.x + retangulo.width / 2),
        pontoY - (retangulo.y + retangulo.height / 2),
      );
      if (distancia < menorDistancia) {
        menorDistancia = distancia;
        alvo = candidatoId;
      }
    }

    const alvoLayout = alvo ? medidas.current[alvo] : undefined;
    if (
      !alvo ||
      !alvoLayout ||
      (!alvoContido && menorDistancia > Math.max(alvoLayout.width, alvoLayout.height) * 0.55)
    ) {
      return;
    }

    const ordem = ordemAtual.current;
    const origemIndex = ordem.indexOf(id);
    const alvoIndex = ordem.indexOf(alvo);
    if (origemIndex === -1 || alvoIndex === -1 || origemIndex === alvoIndex) return;

    const proximaOrdem = [...ordem];
    const [movido] = proximaOrdem.splice(origemIndex, 1);
    proximaOrdem.splice(alvoIndex, 0, movido);
    ordemAtual.current = proximaOrdem;
    setOrdemDuranteArrasto(proximaOrdem);
  };

  const finalizarArrasto = (id: string) => {
    if (arrasto.current?.id !== id) return;

    const novaOrdem = ordemAtual.current;
    arrasto.current = null;
    setIdArrastado(null);
    setOrdemDuranteArrasto(null);
    setCartaoFlutuante(null);
    translacao.setValue({ x: 0, y: 0 });
    reordenarCategorias(novaOrdem);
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
        ref={scrollView}
        scrollEnabled={!idArrastado}
        onLayout={(e) => {
          setLarguraTela(e.nativeEvent.layout.width);
          scrollView.current?.measureInWindow((_x, y, _width, height) => {
            viewport.current = { ...viewport.current, top: y, bottom: y + height, height };
          });
        }}
        onScroll={(e) => {
          scrollY.current = e.nativeEvent.contentOffset.y;
        }}
        scrollEventThrottle={16}
        onContentSizeChange={(_width, height) => {
          viewport.current = { ...viewport.current, contentHeight: height };
        }}
        contentContainerStyle={[styles.centro, styles.grade, { paddingBottom: insets.bottom + 24 }]}
      >
        {categorias.length === 0 && (
          <Text style={[styles.vazio, { color: c.textoSuave }]}>
            Nenhum tópico ainda. Toque em "Novo tópico" para começar.
          </Text>
        )}
        {categoriasExibidas.map((cat) => {
          const { pendentes, urgentes, progresso } = resumirCategoria(cat);

          return (
            <CartaoCategoria
              key={cat.id}
              categoria={cat}
              largura={larguraCard}
              pendentes={pendentes}
              urgentes={urgentes}
              progresso={progresso}
              cores={c}
              arrastando={idArrastado === cat.id}
              onAbrir={() => onAbrir(cat.id)}
              onMenu={() => setMenu(cat)}
              onLongPress={(evento) => iniciarArrasto(cat, evento)}
              onMedir={(layout) => {
                medidas.current[cat.id] = layout;
              }}
              onMover={moverArrastado}
              onSoltar={finalizarArrasto}
            />
          );
        })}
        {cartaoFlutuante && categoriaFlutuante && resumoFlutuante && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.card,
              styles.cartaoFlutuante,
              {
                left: cartaoFlutuante.layout.x,
                top: cartaoFlutuante.layout.y,
                width: cartaoFlutuante.layout.width,
                height: cartaoFlutuante.layout.height,
                backgroundColor: c.card,
                boxShadow: c.sombra,
                transform: [
                  { translateX: translacao.x },
                  { translateY: translacao.y },
                  { scale: 1.04 },
                ],
              },
            ]}
          >
            <ConteudoCategoria
              categoria={categoriaFlutuante}
              pendentes={resumoFlutuante.pendentes}
              urgentes={resumoFlutuante.urgentes}
              progresso={resumoFlutuante.progresso}
              cores={c}
            />
          </Animated.View>
        )}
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

type CoresCategoria = ReturnType<typeof useTema>['c'];

function CartaoCategoria({
  categoria,
  largura,
  pendentes,
  urgentes,
  progresso,
  cores,
  arrastando,
  onAbrir,
  onMenu,
  onLongPress,
  onMedir,
  onMover,
  onSoltar,
}: {
  categoria: Categoria;
  largura: number;
  pendentes: number;
  urgentes: number;
  progresso: number;
  cores: CoresCategoria;
  arrastando: boolean;
  onAbrir: () => void;
  onMenu: () => void;
  onLongPress: (evento: GestureResponderEvent) => void;
  onMedir: (layout: LayoutRectangle) => void;
  onMover: (id: string, pageX: number, pageY: number) => void;
  onSoltar: (id: string) => void;
}) {
  const ignorarProximoToque = useRef(false);
  const limparIgnorar = useRef<ReturnType<typeof setTimeout> | null>(null);
  const callbacks = useRef({
    arrastando,
    onMover,
    onSoltar,
  });
  useLayoutEffect(() => {
    callbacks.current = { arrastando, onMover, onSoltar };
  }, [arrastando, onMover, onSoltar]);

  const [panResponder] = useState(() =>
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: () => callbacks.current.arrastando,
      onPanResponderMove: (_evento, gesto) =>
        callbacks.current.onMover(categoria.id, gesto.moveX, gesto.moveY),
      onPanResponderRelease: () => callbacks.current.onSoltar(categoria.id),
      onPanResponderTerminate: () => callbacks.current.onSoltar(categoria.id),
      onPanResponderTerminationRequest: () => false,
    }),
  );

  return (
    <View
      {...panResponder.panHandlers}
      onLayout={(evento) => onMedir(evento.nativeEvent.layout)}
      style={{ width: largura }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${categoria.nome}. Segure e arraste para mudar a ordem.`}
        delayLongPress={350}
        onPress={() => {
          if (ignorarProximoToque.current) {
            ignorarProximoToque.current = false;
            return;
          }
          onAbrir();
        }}
        onLongPress={(evento) => {
          if (limparIgnorar.current) clearTimeout(limparIgnorar.current);
          ignorarProximoToque.current = true;
          onLongPress(evento);
        }}
        onPressOut={() => {
          if (ignorarProximoToque.current) {
            limparIgnorar.current = setTimeout(() => {
              ignorarProximoToque.current = false;
            }, 500);
          }
        }}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: cores.card,
            boxShadow: cores.sombra,
            opacity: arrastando ? 0.18 : 1,
            transform: [{ scale: !arrastando && pressed ? 0.97 : 1 }],
          },
        ]}
      >
        <ConteudoCategoria
          categoria={categoria}
          pendentes={pendentes}
          urgentes={urgentes}
          progresso={progresso}
          cores={cores}
          onMenu={onMenu}
        />
      </Pressable>
    </View>
  );
}

function ConteudoCategoria({
  categoria,
  pendentes,
  urgentes,
  progresso,
  cores,
  onMenu,
}: {
  categoria: Categoria;
  pendentes: number;
  urgentes: number;
  progresso: number;
  cores: CoresCategoria;
  onMenu?: () => void;
}) {
  return (
    <>
      <View style={styles.cardTopo}>
        <View style={[styles.emoji, { backgroundColor: categoria.cor + '26' }]}>
          <Text style={{ fontSize: 26 }}>{categoria.emoji}</Text>
        </View>
        {onMenu ? (
          <Pressable onPress={onMenu} hitSlop={10} accessibilityLabel="Opções do tópico">
            <Ionicons name="ellipsis-horizontal" size={20} color={cores.textoSuave} />
          </Pressable>
        ) : (
          <View style={styles.espacoMenu} />
        )}
      </View>

      <Text style={[styles.nome, { color: cores.texto }]} numberOfLines={1}>
        {categoria.nome}
      </Text>
      <Text style={[styles.info, { color: cores.textoSuave }]}>
        {pendentes} pendente{pendentes === 1 ? '' : 's'}
      </Text>

      <View style={[styles.barra, { backgroundColor: cores.fundo }]}>
        <View style={[styles.barraCheia, { width: `${progresso * 100}%`, backgroundColor: categoria.cor }]} />
      </View>

      {urgentes > 0 && (
        <View style={[styles.pilula, { backgroundColor: cores.urgenteFundo }]}>
          <Text style={[styles.pilulaTexto, { color: cores.urgente }]}>
            🔥 {urgentes} urgente{urgentes === 1 ? '' : 's'}
          </Text>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  centro: { width: '100%', maxWidth: 1000, alignSelf: 'center' },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: ESPACO, paddingHorizontal: PADDING, paddingTop: 8 },
  card: { borderRadius: 26, padding: 16, minHeight: 170 },
  cartaoFlutuante: { position: 'absolute', zIndex: 10, elevation: 8, flex: 1 },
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
  espacoMenu: { width: 20, height: 20 },
  nome: { fontSize: 17, fontWeight: '700' },
  info: { fontSize: 13, marginTop: 2 },
  barra: { height: 6, borderRadius: 3, marginTop: 12, overflow: 'hidden' },
  barraCheia: { height: '100%', borderRadius: 3 },
  pilula: { alignSelf: 'flex-start', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4, marginTop: 10 },
  pilulaTexto: { fontSize: 12, fontWeight: '700' },
});
