


import {
  Platform,
  TextInput,
  Alert,
  StyleSheet,
  Button,
  KeyboardAvoidingView,
  ScrollView
} from 'react-native';

import DateTimePicker from '@react-native-community/datetimepicker';
import { ThemedView } from '@/components/themed-view';
import { criarTarefa, listarTarefas } from '../../src/database';
import { useState } from 'react';
import { agendarNotificacao } from '../../src/notifications';

export default function AdicionarTarefa() {
  const [titulo, setTitulo] = useState('');
  const [conteudo, setConteudo] = useState('');
  const [motraData, setMostraData] = useState(false)
  const [data, setData] = useState(new Date())

  async function handleCriarTarefa() {
    if (!titulo.trim()) {
      Alert.alert('Erro', 'Digite um título para a tarefa');
      return;
    }
    try {
      await criarTarefa(titulo, conteudo);
      await agendarNotificacao(
        "LEMBRETE:",
        titulo,
        data,
      )
      setTitulo('');
      setConteudo('');
      Alert.alert('Sucesso', 'Tarefa criada com sucesso');
    } catch (error) {
      console.log('Erro ao criar tarefa: ', error);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <ThemedView style={styles.container}>
          <TextInput
            placeholder="Digite sua tarefa..."
            value={titulo}
            onChangeText={setTitulo}
            style={styles.input}
          />
          <TextInput
            placeholder="Digite uma descrição..."
            value={conteudo}
            onChangeText={setConteudo}
            style={styles.input}
          />
          <Button title="Escolher horário" onPress={() => setMostraData(true)} />

          {motraData && (
            <DateTimePicker
              value={data}
              mode="dateTime"
              is24Hour={true}
              onChange={(event, dataSelecionada) => {
                setMostraData(false);
                if (dataSelecionada) setData(dataSelecionada)
              }}

            />
          )}

          <Button title="Adicionar" onPress={handleCriarTarefa} />
        </ThemedView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'flex-start', // deixa no topo
  },
  container: {
    alignSelf: 'center',
    alignItems: 'center',
    width: '90%',
    marginTop: 50, // espaçamento do topo
    backgroundColor: '#F9FAFB',
  },
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginVertical: 8,
    backgroundColor: '#fff',
  },
});

