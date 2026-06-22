import React, { useEffect, useState } from 'react';

import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  collection,
  getDocs,
  query,
  where,
} from 'firebase/firestore';

import { db } from '../services/firebaseConfig';

import {
  createAppointment,
  getFullDates,
  getUnavailableHours,
} from '../services/appointmentService';

import { useTheme } from '../contexts/ThemeContext';

type Especialidade = {
  id: string;
  nome?: string;
  ativo?: boolean;
};

function gerarDatasDisponiveis() {
  const datas: string[] = [];
  const hoje = new Date();
  let contadorDias = 0;

  while (datas.length < 30) {
    const dataAtual = new Date(hoje);
    dataAtual.setDate(hoje.getDate() + contadorDias);

    const diaSemana = dataAtual.getDay();

    if (diaSemana !== 0) {
      const dia = String(dataAtual.getDate()).padStart(2, '0');
      const mes = String(dataAtual.getMonth() + 1).padStart(2, '0');
      const ano = dataAtual.getFullYear();

      datas.push(`${dia}/${mes}/${ano}`);
    }

    contadorDias++;
  }

  return datas;
}

const datasDisponiveis = gerarDatasDisponiveis();

const horarios = [
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '14:00',
  '15:00',
  '16:00',
];

export default function ScheduleAppointmentScreen({ navigation }: any) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [especialidades, setEspecialidades] = useState<Especialidade[]>([]);
  const [carregandoEspecialidades, setCarregandoEspecialidades] = useState(true);

  const [especialidade, setEspecialidade] = useState('');
  const [medico, setMedico] = useState('');
  const [data, setData] = useState('');
  const [horario, setHorario] = useState('');

  const [medicosDisponiveis, setMedicosDisponiveis] = useState<string[]>([]);
  const [horariosIndisponiveis, setHorariosIndisponiveis] = useState<string[]>([]);
  const [datasLotadas, setDatasLotadas] = useState<string[]>([]);

  async function carregarEspecialidades() {
    try {
      setCarregandoEspecialidades(true);

      const snapshot = await getDocs(
        collection(db, 'especialidades')
      );

      const lista = snapshot.docs.map((documento) => ({
        id: documento.id,
        ...documento.data(),
      })) as Especialidade[];

      const especialidadesAtivas = lista.filter(
        (item) => item.ativo === true
      );

      setEspecialidades(especialidadesAtivas);
    } catch {
      setEspecialidades([]);
    } finally {
      setCarregandoEspecialidades(false);
    }
  }

  async function carregarMedicos() {
    if (!especialidade) {
      setMedicosDisponiveis([]);
      return;
    }

    try {
      const medicosQuery = query(
        collection(db, 'medicos'),
        where('especialidade', '==', especialidade),
        where('ativo', '==', true)
      );

      const snapshot = await getDocs(medicosQuery);

      const lista = snapshot.docs.map(
        (documento) => documento.data().nome
      );

      setMedicosDisponiveis(lista as string[]);
    } catch {
      setMedicosDisponiveis([]);
    }
  }

  async function carregarDatasLotadas() {
    if (!especialidade || !medico) {
      setDatasLotadas([]);
      return;
    }

    try {
      const lotadas = await getFullDates(
        especialidade,
        medico,
        datasDisponiveis,
        horarios
      );

      setDatasLotadas(lotadas);
    } catch {
      setDatasLotadas([]);
    }
  }

  async function carregarHorariosIndisponiveis() {
    if (!especialidade || !medico || !data) {
      setHorariosIndisponiveis([]);
      return;
    }

    try {
      const indisponiveis = await getUnavailableHours(
        especialidade,
        medico,
        data
      );

      setHorariosIndisponiveis(indisponiveis as string[]);
    } catch {
      setHorariosIndisponiveis([]);
    }
  }

  useEffect(() => {
    carregarEspecialidades();
  }, []);

  useEffect(() => {
    carregarMedicos();
  }, [especialidade]);

  useEffect(() => {
    carregarDatasLotadas();
  }, [especialidade, medico]);

  useEffect(() => {
    carregarHorariosIndisponiveis();
  }, [especialidade, medico, data]);

  const horariosDisponiveis = horarios.filter(
    (item) => !horariosIndisponiveis.includes(item)
  );

  async function confirmarConsulta() {
    try {
      if (!especialidade || !medico || !data || !horario) {
        Alert.alert(
          'Atenção',
          'Selecione especialidade, médico, data e horário.'
        );
        return;
      }

      await createAppointment(
        especialidade,
        medico,
        data,
        horario
      );

      Alert.alert(
        'Consulta agendada!',
        `Especialidade: ${especialidade}\nMédico: ${medico}\nData: ${data}\nHorário: ${horario}`,
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('MyAppointments'),
          },
        ]
      );
    } catch (error: any) {
      Alert.alert(
        'Erro',
        error.message || 'Não foi possível marcar a consulta.'
      );
    }
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>✚</Text>
        <Text style={styles.title}>Marcar Consulta</Text>
        <Text style={styles.subtitle}>Clínica Saúde&Vida</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Escolha a especialidade</Text>

        {carregandoEspecialidades ? (
          <Text style={styles.emptyText}>
            Carregando especialidades...
          </Text>
        ) : especialidades.length === 0 ? (
          <Text style={styles.emptyText}>
            Nenhuma especialidade disponível no momento.
          </Text>
        ) : (
          especialidades.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.option,
                especialidade === item.nome && styles.optionSelected,
              ]}
              onPress={() => {
                setEspecialidade(item.nome || '');
                setMedico('');
                setData('');
                setHorario('');
                setDatasLotadas([]);
                setHorariosIndisponiveis([]);
                setMedicosDisponiveis([]);
              }}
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
      </View>

      {especialidade !== '' && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Escolha o médico</Text>

          {medicosDisponiveis.length === 0 ? (
            <Text style={styles.emptyText}>
              Nenhum médico disponível para esta especialidade.
            </Text>
          ) : (
            medicosDisponiveis.map((item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.option,
                  medico === item && styles.optionSelected,
                ]}
                onPress={() => {
                  setMedico(item);
                  setData('');
                  setHorario('');
                  setHorariosIndisponiveis([]);
                }}
              >
                <Text
                  style={[
                    styles.optionText,
                    medico === item && styles.optionTextSelected,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))
          )}
        </View>
      )}

      {medico !== '' && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Escolha a data</Text>

          <View style={styles.dateContainer}>
            {datasDisponiveis.map((item) => {
              const dataLotada = datasLotadas.includes(item);

              return (
                <TouchableOpacity
                  key={item}
                  disabled={dataLotada}
                  style={[
                    styles.dateButton,
                    data === item && styles.dateButtonSelected,
                    dataLotada && styles.dateButtonDisabled,
                  ]}
                  onPress={() => {
                    setData(item);
                    setHorario('');
                  }}
                >
                  <Text
                    style={[
                      styles.dateText,
                      data === item && styles.dateTextSelected,
                      dataLotada && styles.dateTextDisabled,
                    ]}
                  >
                    {dataLotada ? 'Lotado' : item}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

      {data !== '' && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Escolha o horário</Text>

          {horariosDisponiveis.length === 0 ? (
            <Text style={styles.emptyText}>
              Não há horários disponíveis para esta data.
            </Text>
          ) : (
            <View style={styles.hoursContainer}>
              {horariosDisponiveis.map((item) => (
                <TouchableOpacity
                  key={item}
                  style={[
                    styles.hourButton,
                    horario === item && styles.hourButtonSelected,
                  ]}
                  onPress={() => setHorario(item)}
                >
                  <Text
                    style={[
                      styles.hourText,
                      horario === item && styles.hourTextSelected,
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      )}

      <TouchableOpacity
        style={styles.confirmButton}
        onPress={confirmarConsulta}
      >
        <Text style={styles.confirmButtonText}>
          Confirmar Consulta
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.navigate('Dashboard')}
      >
        <Text style={styles.backText}>Voltar para Dashboard</Text>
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
  },

  card: {
    backgroundColor: colors.card,
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 20,
    padding: 22,
  },

  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
  },

  option: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.input,
    padding: 15,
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
    color: '#FFFFFF',
  },

  dateContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  dateButton: {
    width: '30%',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    borderColor: '#D1D5DB',
    borderWidth: 1,
    alignItems: 'center',
  },

  dateButtonSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  dateButtonDisabled: {
    backgroundColor: '#E5E7EB',
    borderColor: '#D1D5DB',
    opacity: 0.7,
  },

  dateText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
  },

  dateTextSelected: {
    color: '#FFFFFF',
  },

  dateTextDisabled: {
    color: '#9CA3AF',
  },

  hoursContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  hourButton: {
    width: '30%',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: colors.input,
    borderColor: colors.border,
    borderWidth: 1,
    alignItems: 'center',
  },

  hourButtonSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  hourText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },

  hourTextSelected: {
    color: '#FFFFFF',
  },

  emptyText: {
    fontSize: 16,
    color: colors.subtitle,
    textAlign: 'center',
    lineHeight: 24,
  },

  confirmButton: {
    backgroundColor: colors.primary,
    marginHorizontal: 20,
    padding: 17,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 5,
  },

  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },

  backButton: {
    alignItems: 'center',
    marginTop: 22,
    marginBottom: 40,
  },

  backText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  });
}