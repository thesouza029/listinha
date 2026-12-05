import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTema } from '../theme';

export type Acao = {
  rotulo: string;
  icone: any;
  perigo?: boolean;
  /** Se definido, pede confirmação com essa mensagem antes de executar */
  confirmar?: string;
  onPress: () => void;
};

type Props = {
  visivel: boolean;
  titulo: string;
  acoes: Acao[];
  onFechar: () => void;
};

/** Menu de opções (editar, excluir...) com etapa de confirmação embutida. */
export function AcoesModal({ visivel, titulo, acoes, onFechar }: Props) {
  const { c } = useTema();
  const [confirmando, setConfirmando] = useState<Acao | null>(null);

  useEffect(() => {
    if (!visivel) setConfirmando(null);
  }, [visivel]);

  const executar = (a: Acao) => {
    if (a.confirmar && !confirmando) return setConfirmando(a);
    onFechar();
    a.onPress();
  };

  return (
    <Modal visible={visivel} transparent animationType="fade" onRequestClose={onFechar}>
      <Pressable style={[styles.overlay, { backgroundColor: c.overlay }]} onPress={onFechar}>
        <Pressable style={[styles.caixa, { backgroundColor: c.card }]} onPress={() => {}}>
          {confirmando ? (
            <>
              <Text style={[styles.titulo, { color: c.texto }]}>Tem certeza?</Text>
              <Text style={[styles.mensagem, { color: c.textoSuave }]}>{confirmando.confirmar}</Text>
              <View style={styles.linhaBotoes}>
                <Pressable
                  style={[styles.botao, { backgroundColor: c.fundo }]}
                  onPress={() => setConfirmando(null)}
                >
                  <Text style={[styles.botaoTexto, { color: c.texto }]}>Cancelar</Text>
                </Pressable>
                <Pressable
                  style={[styles.botao, { backgroundColor: c.urgente }]}
                  onPress={() => executar(confirmando)}
                >
                  <Text style={[styles.botaoTexto, { color: '#fff' }]}>{confirmando.rotulo}</Text>
                </Pressable>
              </View>
            </>
          ) : (
            <>
              <Text style={[styles.titulo, { color: c.texto }]} numberOfLines={2}>
                {titulo}
              </Text>
              {acoes.map((a) => (
                <Pressable
                  key={a.rotulo}
                  onPress={() => executar(a)}
                  style={({ pressed }) => [styles.opcao, { backgroundColor: pressed ? c.fundo : 'transparent' }]}
                >
                  <Ionicons name={a.icone} size={20} color={a.perigo ? c.urgente : c.texto} />
                  <Text style={[styles.opcaoTexto, { color: a.perigo ? c.urgente : c.texto }]}>{a.rotulo}</Text>
                </Pressable>
              ))}
            </>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  caixa: { width: '100%', maxWidth: 380, borderRadius: 28, padding: 20 },
  titulo: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  mensagem: { fontSize: 15, lineHeight: 21, marginBottom: 20 },
  opcao: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, paddingHorizontal: 12, borderRadius: 16 },
  opcaoTexto: { fontSize: 16, fontWeight: '500' },
  linhaBotoes: { flexDirection: 'row', gap: 10 },
  botao: { flex: 1, paddingVertical: 14, borderRadius: 18, alignItems: 'center' },
  botaoTexto: { fontSize: 15, fontWeight: '700' },
});
