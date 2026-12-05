import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useTema } from '../theme';
import { Categoria } from '../types';

const EMOJIS = ['📚', '🙋', '🏠', '💼', '🛒', '💪', '🎮', '💰', '✈️', '🎵', '🐶', '❤️', '🧪', '🍳', '🌱', '⭐'];
const CORES = ['#6366F1', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#EF4444', '#8B5CF6', '#14B8A6'];

type Props = {
  visivel: boolean;
  inicial?: Categoria | null;
  onSalvar: (dados: Omit<Categoria, 'id'>) => void;
  onFechar: () => void;
};

export function CategoriaModal({ visivel, inicial, onSalvar, onFechar }: Props) {
  const { c } = useTema();
  const [nome, setNome] = useState('');
  const [emoji, setEmoji] = useState(EMOJIS[0]);
  const [cor, setCor] = useState(CORES[0]);

  useEffect(() => {
    if (visivel) {
      setNome(inicial?.nome ?? '');
      setEmoji(inicial?.emoji ?? EMOJIS[Math.floor(Math.random() * EMOJIS.length)]);
      setCor(inicial?.cor ?? CORES[Math.floor(Math.random() * CORES.length)]);
    }
  }, [visivel, inicial]);

  const salvar = () => {
    if (!nome.trim()) return;
    onSalvar({ nome: nome.trim(), emoji, cor });
    onFechar();
  };

  return (
    <Modal visible={visivel} transparent animationType="fade" onRequestClose={onFechar}>
      <Pressable style={[styles.overlay, { backgroundColor: c.overlay }]} onPress={onFechar}>
        <Pressable style={[styles.caixa, { backgroundColor: c.card }]} onPress={() => {}}>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <View style={styles.preview}>
              <View style={[styles.previewEmoji, { backgroundColor: cor + '26' }]}>
                <Text style={{ fontSize: 34 }}>{emoji}</Text>
              </View>
              <Text style={[styles.titulo, { color: c.texto }]}>
                {inicial ? 'Editar tópico' : 'Novo tópico'}
              </Text>
            </View>

            <Text style={[styles.rotulo, { color: c.textoSuave }]}>Nome</Text>
            <TextInput
              value={nome}
              onChangeText={setNome}
              placeholder="Ex.: Trabalho, Mercado..."
              placeholderTextColor={c.textoSuave}
              autoFocus
              onSubmitEditing={salvar}
              style={[styles.input, { backgroundColor: c.fundo, color: c.texto }]}
            />

            <Text style={[styles.rotulo, { color: c.textoSuave }]}>Ícone</Text>
            <View style={styles.grade}>
              {EMOJIS.map((e) => (
                <Pressable
                  key={e}
                  onPress={() => setEmoji(e)}
                  style={[
                    styles.opcaoEmoji,
                    { backgroundColor: e === emoji ? cor + '33' : c.fundo, borderColor: e === emoji ? cor : 'transparent' },
                  ]}
                >
                  <Text style={{ fontSize: 22 }}>{e}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={[styles.rotulo, { color: c.textoSuave }]}>Cor</Text>
            <View style={styles.grade}>
              {CORES.map((k) => (
                <Pressable
                  key={k}
                  onPress={() => setCor(k)}
                  style={[styles.opcaoCor, { backgroundColor: k, borderColor: k === cor ? c.texto : 'transparent' }]}
                />
              ))}
            </View>

            <View style={styles.linhaBotoes}>
              <Pressable style={[styles.botao, { backgroundColor: c.fundo }]} onPress={onFechar}>
                <Text style={[styles.botaoTexto, { color: c.texto }]}>Cancelar</Text>
              </Pressable>
              <Pressable
                style={[styles.botao, { backgroundColor: c.primaria, opacity: nome.trim() ? 1 : 0.5 }]}
                onPress={salvar}
              >
                <Text style={[styles.botaoTexto, { color: c.primariaTexto }]}>Salvar</Text>
              </Pressable>
            </View>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  caixa: { width: '100%', maxWidth: 420, maxHeight: '90%', borderRadius: 28, padding: 22 },
  preview: { alignItems: 'center', marginBottom: 8 },
  previewEmoji: { width: 72, height: 72, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  titulo: { fontSize: 20, fontWeight: '800' },
  rotulo: { fontSize: 13, fontWeight: '600', marginTop: 16, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16 },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  opcaoEmoji: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  opcaoCor: { width: 36, height: 36, borderRadius: 18, borderWidth: 3 },
  linhaBotoes: { flexDirection: 'row', gap: 10, marginTop: 24 },
  botao: { flex: 1, paddingVertical: 14, borderRadius: 18, alignItems: 'center' },
  botaoTexto: { fontSize: 15, fontWeight: '700' },
});
