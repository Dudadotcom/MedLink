import React, { useEffect, useState } from 'react';

import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  addDoc,
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';

import { db } from '../services/firebaseConfig';
import { useTheme } from '../contexts/ThemeContext';

type Medico = {
  id: string;
  nome?: string;
  especialidade?: string;
  ativo?: boolean;
};

type Especialidade = {
  id: string;
  nome?: string;
  ativo?: boolean;
};

export default function AdminDoctorsScreen({ navigation }: any) {
    const { colors } = useTheme();
    const styles = createStyles(colors);

  const [nome, setNome] = useState('');
  const [especialidade, setEspecialidade] = useState('');
  const [nomeEspecialidade, setNomeEspecialidade] = useState('');

  const [medicos, setMedicos] = useState<Medico[]>([]);
  const [especialidades, setEspecialidades] = useState<Especialidade[]>([]);

  const [carregandoMedicos, setCarregandoMedicos] = useState(true);
  const [carregandoEspecialidades, setCarregandoEspecialidades] = useState(true);

  const [salvandoMedico, setSalvandoMedico] = useState(false);
  const [salvandoEspecialidade, setSalvandoEspecialidade] = useState(false);

  const [especialidadeEditandoId, setEspecialidadeEditandoId] = useState('');
  const [medicoEditandoId, setMedicoEditandoId] = useState('');

  async function carregarEspecialidades() {
    try {
      setCarregandoEspecialidades(true);

      const especialidadesQuery = query(
        collection(db, 'especialidades'),
        orderBy('nome', 'asc')
      );

      const snapshot = await getDocs(especialidadesQuery);

      const lista = snapshot.docs.map((documento) => ({
        id: documento.id,
        ...documento.data(),
      })) as Especialidade[];

      setEspecialidades(lista);
    } catch {
      Alert.alert('Erro', 'Não foi possível carregar as especialidades.');
    } finally {
      setCarregandoEspecialidades(false);
    }
  }

  async function carregarMedicos() {
    try {
      setCarregandoMedicos(true);

      const medicosQuery = query(
        collection(db, 'medicos'),
        orderBy('nome', 'asc')
      );

      const snapshot = await getDocs(medicosQuery);

      const lista = snapshot.docs.map((documento) => ({
        id: documento.id,
        ...documento.data(),
      })) as Medico[];

      setMedicos(lista);
    } catch {
      Alert.alert('Erro', 'Não foi possível carregar os médicos.');
    } finally {
      setCarregandoMedicos(false);
    }
  }

  function cancelarEdicaoEspecialidade() {
    setEspecialidadeEditandoId('');
    setNomeEspecialidade('');
  }

  function cancelarEdicaoMedico() {
    setMedicoEditandoId('');
    setNome('');
    setEspecialidade('');
  }

  function iniciarEdicaoEspecialidade(item: Especialidade) {
    setEspecialidadeEditandoId(item.id);
    setNomeEspecialidade(item.nome || '');
  }

  function iniciarEdicaoMedico(medico: Medico) {
    setMedicoEditandoId(medico.id);
    setNome(medico.nome || '');
    setEspecialidade(medico.especialidade || '');
  }

  async function salvarEspecialidade() {
    try {
      const nomeFormatado = nomeEspecialidade.trim().replace(/\s+/g, ' ');

      if (!nomeFormatado) {
        Alert.alert('Atenção', 'Digite o nome da especialidade.');
        return;
      }

      if (nomeFormatado.length < 4) {
        Alert.alert('Especialidade inválida', 'Digite uma especialidade válida.');
        return;
      }

      const jaExiste = especialidades.some(
        (item) =>
          item.nome?.toLowerCase() === nomeFormatado.toLowerCase() &&
          item.id !== especialidadeEditandoId
      );

      if (jaExiste) {
        Alert.alert(
          'Especialidade já cadastrada',
          'Essa especialidade já existe no sistema.'
        );
        return;
      }

      setSalvandoEspecialidade(true);

      if (especialidadeEditandoId) {
        await updateDoc(doc(db, 'especialidades', especialidadeEditandoId), {
          nome: nomeFormatado,
          atualizadoEm: serverTimestamp(),
        });

        Alert.alert(
          'Especialidade atualizada',
          'A especialidade foi atualizada com sucesso.'
        );
      } else {
        await addDoc(collection(db, 'especialidades'), {
          nome: nomeFormatado,
          ativo: true,
          criadoEm: serverTimestamp(),
        });

        Alert.alert(
          'Especialidade cadastrada',
          'A especialidade foi cadastrada com sucesso.'
        );
      }

      cancelarEdicaoEspecialidade();
      await carregarEspecialidades();
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar a especialidade.');
    } finally {
      setSalvandoEspecialidade(false);
    }
  }

  async function alterarStatusEspecialidade(especialidadeItem: Especialidade) {
    try {
      await updateDoc(doc(db, 'especialidades', especialidadeItem.id), {
        ativo: !especialidadeItem.ativo,
      });

      setEspecialidades((listaAtual) =>
        listaAtual.map((item) =>
          item.id === especialidadeItem.id
            ? { ...item, ativo: !especialidadeItem.ativo }
            : item
        )
      );

      if (especialidade === especialidadeItem.nome && especialidadeItem.ativo) {
        setEspecialidade('');
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível alterar o status da especialidade.');
    }
  }

  async function salvarMedico() {
    try {
      const nomeFormatado = nome.trim().replace(/\s+/g, ' ');

      if (!nomeFormatado || !especialidade) {
        Alert.alert(
          'Atenção',
          'Preencha o nome do médico e selecione uma especialidade.'
        );
        return;
      }

      if (nomeFormatado.length < 6) {
        Alert.alert('Nome inválido', 'Digite um nome de médico válido.');
        return;
      }

      setSalvandoMedico(true);

      if (medicoEditandoId) {
        await updateDoc(doc(db, 'medicos', medicoEditandoId), {
          nome: nomeFormatado,
          especialidade,
          atualizadoEm: serverTimestamp(),
        });

        Alert.alert('Médico atualizado', 'O médico foi atualizado com sucesso.');
      } else {
        await addDoc(collection(db, 'medicos'), {
          nome: nomeFormatado,
          especialidade,
          ativo: true,
          criadoEm: serverTimestamp(),
        });

        Alert.alert('Médico cadastrado', 'O médico foi cadastrado com sucesso.');
      }

      cancelarEdicaoMedico();
      await carregarMedicos();
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar o médico.');
    } finally {
      setSalvandoMedico(false);
    }
  }

  async function alterarStatusMedico(medico: Medico) {
    try {
      await updateDoc(doc(db, 'medicos', medico.id), {
        ativo: !medico.ativo,
      });

      setMedicos((listaAtual) =>
        listaAtual.map((item) =>
          item.id === medico.id
            ? { ...item, ativo: !medico.ativo }
            : item
        )
      );
    } catch {
      Alert.alert('Erro', 'Não foi possível alterar o status do médico.');
    }
  }

  useEffect(() => {
    carregarEspecialidades();
    carregarMedicos();
  }, []);

  const especialidadesAtivas = especialidades.filter((item) => item.ativo);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>⚕️</Text>

        <Text style={styles.title}>Médicos</Text>

        <Text style={styles.subtitle}>
          Cadastre e gerencie médicos e especialidades
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          {especialidadeEditandoId
            ? 'Editar Especialidade'
            : 'Cadastrar Especialidade'}
        </Text>

        <Text style={styles.label}>Nome da especialidade</Text>

        <TextInput
            style={styles.input}
            placeholder="Ex: Neurologia"
            placeholderTextColor={colors.subtitle}
            value={nomeEspecialidade}
            onChangeText={setNomeEspecialidade}
        />

        <TouchableOpacity
          style={styles.saveButton}
          onPress={salvarEspecialidade}
          disabled={salvandoEspecialidade}
        >
          <Text style={styles.saveButtonText}>
            {salvandoEspecialidade
              ? 'Salvando...'
              : especialidadeEditandoId
                ? 'Salvar Alteração'
                : 'Cadastrar Especialidade'}
          </Text>
        </TouchableOpacity>

        {especialidadeEditandoId !== '' && (
          <TouchableOpacity
            style={styles.cancelEditButton}
            onPress={cancelarEdicaoEspecialidade}
          >
            <Text style={styles.cancelEditButtonText}>
              Cancelar Edição
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Especialidades Cadastradas
        </Text>

        {carregandoEspecialidades ? (
          <Text style={styles.emptyText}>
            Carregando especialidades...
          </Text>
        ) : especialidades.length === 0 ? (
          <Text style={styles.emptyText}>
            Nenhuma especialidade cadastrada.
          </Text>
        ) : (
          especialidades.map((item) => (
            <View key={item.id} style={styles.doctorCard}>
              <Text style={styles.doctorName}>
                {item.nome}
              </Text>

              <Text
                style={[
                  styles.doctorStatus,
                  item.ativo ? styles.activeText : styles.inactiveText,
                ]}
              >
                {item.ativo ? 'Ativa' : 'Inativa'}
              </Text>

              <TouchableOpacity
                style={styles.editButton}
                onPress={() => iniciarEdicaoEspecialidade(item)}
              >
                <Text style={styles.editButtonText}>
                  Editar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.statusButton,
                  item.ativo ? styles.disableButton : styles.enableButton,
                ]}
                onPress={() => alterarStatusEspecialidade(item)}
              >
                <Text
                  style={[
                    styles.statusButtonText,
                    item.ativo
                      ? styles.disableButtonText
                      : styles.enableButtonText,
                  ]}
                >
                  {item.ativo ? 'Inativar' : 'Ativar'}
                </Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          {medicoEditandoId ? 'Editar Médico' : 'Cadastrar Médico'}
        </Text>

        <Text style={styles.label}>Nome do médico</Text>

        <TextInput
            style={styles.input}
            placeholder="Ex: Dr. Carlos Almeida"
            placeholderTextColor={colors.subtitle}
            value={nome}
            onChangeText={setNome}
        />

        <Text style={styles.label}>Especialidade</Text>

        {especialidadesAtivas.length === 0 ? (
          <Text style={styles.emptyText}>
            Cadastre uma especialidade ativa antes de cadastrar médicos.
          </Text>
        ) : (
          especialidadesAtivas.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.option,
                especialidade === item.nome && styles.optionSelected,
              ]}
              onPress={() => setEspecialidade(item.nome || '')}
            >
              <Text
                style={[
                  styles.optionText,
                  especialidade === item.nome && styles.optionTextSelected,
                ]}
              >
                {item.nome}
              </Text>
            </TouchableOpacity>
          ))
        )}

        <TouchableOpacity
          style={[
            styles.saveButton,
            especialidadesAtivas.length === 0 && styles.disabledButton,
          ]}
          onPress={salvarMedico}
          disabled={salvandoMedico || especialidadesAtivas.length === 0}
        >
          <Text style={styles.saveButtonText}>
            {salvandoMedico
              ? 'Salvando...'
              : medicoEditandoId
                ? 'Salvar Alteração'
                : 'Cadastrar Médico'}
          </Text>
        </TouchableOpacity>

        {medicoEditandoId !== '' && (
          <TouchableOpacity
            style={styles.cancelEditButton}
            onPress={cancelarEdicaoMedico}
          >
            <Text style={styles.cancelEditButtonText}>
              Cancelar Edição
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Médicos Cadastrados
        </Text>

        {carregandoMedicos ? (
          <Text style={styles.emptyText}>
            Carregando médicos...
          </Text>
        ) : medicos.length === 0 ? (
          <Text style={styles.emptyText}>
            Nenhum médico cadastrado.
          </Text>
        ) : (
          medicos.map((medico) => (
            <View key={medico.id} style={styles.doctorCard}>
              <Text style={styles.doctorName}>
                {medico.nome}
              </Text>

              <Text style={styles.doctorInfo}>
                Especialidade: {medico.especialidade}
              </Text>

              <Text
                style={[
                  styles.doctorStatus,
                  medico.ativo ? styles.activeText : styles.inactiveText,
                ]}
              >
                {medico.ativo ? 'Ativo' : 'Inativo'}
              </Text>

              <TouchableOpacity
                style={styles.editButton}
                onPress={() => iniciarEdicaoMedico(medico)}
              >
                <Text style={styles.editButtonText}>
                  Editar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.statusButton,
                  medico.ativo ? styles.disableButton : styles.enableButton,
                ]}
                onPress={() => alterarStatusMedico(medico)}
              >
                <Text
                  style={[
                    styles.statusButtonText,
                    medico.ativo
                      ? styles.disableButtonText
                      : styles.enableButtonText,
                  ]}
                >
                  {medico.ativo ? 'Inativar' : 'Ativar'}
                </Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.navigate('AdminDashboard')}
      >
        <Text style={styles.backText}>
          Voltar para o painel
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function createStyles(colors: any) {
  return StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  header: {
    alignItems: 'center',
    paddingTop: 70,
    paddingBottom: 25,
  },

  logo: {
    fontSize: 54,
    marginBottom: 8,
    color: colors.primary,
  },

  title: {
    fontSize: 34,
    fontWeight: 'bold',
    color: colors.text,
  },

  subtitle: {
    fontSize: 18,
    color: colors.subtitle,
    marginTop: 8,
    textAlign: 'center',
  },

  card: {
    backgroundColor: colors.card,
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 20,
    padding: 24,
  },

  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 18,
  },

  label: {
    fontSize: 15,
    color: colors.subtitle,
    marginBottom: 7,
    marginTop: 10,
  },

  input: {
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: 12,
  padding: 14,
  fontSize: 16,
  backgroundColor: colors.background,
  color: colors.text,
  marginBottom: 10,
},

  option: {
  borderWidth: 1,
  borderColor: colors.border,
  backgroundColor: colors.background,
  padding: 14,
  borderRadius: 12,
  marginBottom: 10,
},

  optionSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  optionText: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '600',
  },

  optionTextSelected: {
    color: colors.card,
  },

  saveButton: {
    backgroundColor: colors.primary,
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },

  disabledButton: {
    backgroundColor: '#9CA3AF',
  },

  saveButtonText: {
    color: colors.card,
    fontSize: 16,
    fontWeight: 'bold',
  },

  cancelEditButton: {
    borderWidth: 1,
    borderColor: colors.subtitle,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },

  cancelEditButtonText: {
    color: colors.subtitle,
    fontSize: 16,
    fontWeight: 'bold',
  },

  doctorCard: {
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: 14,
  padding: 16,
  marginBottom: 14,
  backgroundColor: colors.background,
},

  doctorName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 6,
  },

  doctorInfo: {
    fontSize: 15,
    color: colors.subtitle,
    marginBottom: 8,
  },

  doctorStatus: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  activeText: {
    color: '#166534',
  },

  inactiveText: {
    color: '#991B1B',
  },

  editButton: {
    borderWidth: 1,
    borderColor: colors.primary,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 10,
  },

  editButtonText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: 'bold',
  },

  statusButton: {
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },

  disableButton: {
    borderWidth: 1,
    borderColor: '#DC2626',
  },

  enableButton: {
    backgroundColor: colors.primary,
  },

  statusButtonText: {
    fontSize: 15,
    fontWeight: 'bold',
  },

  disableButtonText: {
    color: '#DC2626',
  },

  enableButtonText: {
    color: colors.card,
  },

  emptyText: {
    fontSize: 16,
    color: colors.subtitle,
    textAlign: 'center',
    lineHeight: 24,
  },

  backButton: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 40,
  },

  backText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  });
}