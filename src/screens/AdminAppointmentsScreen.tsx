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
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';

import { db } from '../services/firebaseConfig';
import { useTheme } from '../contexts/ThemeContext';

type Consulta = {
  id: string;
  userEmail?: string;
  especialidade?: string;
  medico?: string;
  data?: string;
  horario?: string;
  status?: string;
};

export default function AdminAppointmentsScreen({ navigation }: any) {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [carregando, setCarregando] = useState(true);

  async function carregarConsultas() {
    try {
      setCarregando(true);

      const consultasQuery = query(
        collection(db, 'consultas'),
        orderBy('criadoEm', 'desc')
      );

      const snapshot = await getDocs(consultasQuery);

      const lista = snapshot.docs.map((documento) => ({
        id: documento.id,
        ...documento.data(),
      })) as Consulta[];

      setConsultas(lista);
    } catch {
      Alert.alert(
        'Erro',
        'Não foi possível carregar as consultas.'
      );
    } finally {
      setCarregando(false);
    }
  }

  async function cancelarConsulta(consultaId: string) {
    Alert.alert(
      'Cancelar consulta',
      'Tem certeza que deseja cancelar esta consulta?',
      [
        {
          text: 'Não',
          style: 'cancel',
        },
        {
          text: 'Sim, cancelar',
          style: 'destructive',
          onPress: async () => {
            try {
              await updateDoc(doc(db, 'consultas', consultaId), {
                status: 'cancelada',
                canceladoEm: serverTimestamp(),
                canceladoPor: 'admin',
              });

              setConsultas((consultasAtuais) =>
                consultasAtuais.map((consulta) =>
                  consulta.id === consultaId
                    ? { ...consulta, status: 'cancelada' }
                    : consulta
                )
              );

              Alert.alert(
                'Consulta cancelada',
                'A consulta foi cancelada com sucesso.'
              );
            } catch {
              Alert.alert(
                'Erro',
                'Não foi possível cancelar a consulta.'
              );
            }
          },
        },
      ]
    );
  }

  useEffect(() => {
    carregarConsultas();
  }, []);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>□</Text>

        <Text style={styles.title}>
          Consultas
        </Text>

        <Text style={styles.subtitle}>
          Todas as consultas agendadas
        </Text>
      </View>

      {carregando ? (
        <Text style={styles.emptyText}>
          Carregando consultas...
        </Text>
      ) : consultas.length === 0 ? (
        <Text style={styles.emptyText}>
          Nenhuma consulta encontrada.
        </Text>
      ) : (
        consultas.map((consulta) => (
          <View key={consulta.id} style={styles.card}>
            <Text style={styles.specialty}>
              {consulta.especialidade || 'Especialidade não informada'}
            </Text>

            <Text style={styles.info}>
              Paciente: {consulta.userEmail || 'Não informado'}
            </Text>

            <Text style={styles.info}>
              Médico: {consulta.medico || 'Não informado'}
            </Text>

            <Text style={styles.info}>
              Data: {consulta.data || 'Não informada'}
            </Text>

            <Text style={styles.info}>
              Horário: {consulta.horario || 'Não informado'}
            </Text>

            <View
              style={[
                styles.statusBadge,
                consulta.status === 'cancelada'
                  ? styles.statusCanceled
                  : styles.statusScheduled,
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  consulta.status === 'cancelada'
                    ? styles.statusCanceledText
                    : styles.statusScheduledText,
                ]}
              >
                {consulta.status || 'sem status'}
              </Text>
            </View>

            {consulta.status !== 'cancelada' && (
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => cancelarConsulta(consulta.id)}
              >
                <Text style={styles.cancelButtonText}>
                  Cancelar Consulta
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ))
      )}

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
      fontWeight: 'bold',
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
      marginBottom: 18,
      borderRadius: 20,
      padding: 24,
    },

    specialty: {
      fontSize: 23,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 14,
    },

    info: {
      fontSize: 16,
      color: colors.subtitle,
      marginBottom: 8,
    },

    statusBadge: {
      alignSelf: 'flex-start',
      paddingVertical: 7,
      paddingHorizontal: 12,
      borderRadius: 999,
      marginTop: 10,
    },

    statusScheduled: {
      backgroundColor: '#DCFCE7',
    },

    statusCanceled: {
      backgroundColor: '#FEE2E2',
    },

    statusText: {
      fontSize: 14,
      fontWeight: 'bold',
      textTransform: 'capitalize',
    },

    statusScheduledText: {
      color: '#166534',
    },

    statusCanceledText: {
      color: '#991B1B',
    },

    cancelButton: {
      borderWidth: 1,
      borderColor: '#DC2626',
      padding: 14,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: 18,
    },

    cancelButtonText: {
      color: '#DC2626',
      fontSize: 16,
      fontWeight: 'bold',
    },

    emptyText: {
      fontSize: 16,
      color: colors.subtitle,
      textAlign: 'center',
      marginTop: 20,
    },

    backButton: {
      alignItems: 'center',
      marginTop: 20,
      marginBottom: 40,
    },

    backText: {
      color: colors.primary,
      fontSize: 16,
      fontWeight: '600',
    },
  });
}