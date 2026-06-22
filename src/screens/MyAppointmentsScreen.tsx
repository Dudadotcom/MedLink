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
  cancelAppointment,
  getMyAppointments,
} from '../services/appointmentService';

import { useTheme } from '../contexts/ThemeContext';

type Consulta = {
  id: string;
  especialidade?: string;
  medico?: string;
  data?: string;
  horario?: string;
};

export default function MyAppointmentsScreen({ navigation }: any) {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [carregando, setCarregando] = useState(true);

  async function carregarConsultas() {
    try {
      setCarregando(true);

      const dados = await getMyAppointments();

      setConsultas(dados as Consulta[]);
    } catch (error: any) {
      Alert.alert(
        'Erro',
        error.message || 'Não foi possível carregar suas consultas.'
      );
    } finally {
      setCarregando(false);
    }
  }

  async function handleCancelAppointment(consultaId: string) {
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
              await cancelAppointment(consultaId);

              Alert.alert(
                'Consulta cancelada',
                'Sua consulta foi cancelada com sucesso.'
              );

              carregarConsultas();
            } catch (error: any) {
              Alert.alert(
                'Erro',
                error.message || 'Não foi possível cancelar a consulta.'
              );
            }
          },
        },
      ]
    );
  }

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      carregarConsultas();
    });

    return unsubscribe;
  }, [navigation]);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>□</Text>
        <Text style={styles.title}>Minhas Consultas</Text>
        <Text style={styles.subtitle}>Clínica Saúde&Vida</Text>
      </View>

      {carregando && (
        <Text style={styles.emptyText}>Carregando consultas...</Text>
      )}

      {!carregando && consultas.length === 0 && (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Nenhuma consulta agendada</Text>
          <Text style={styles.emptyText}>
            Quando você marcar uma consulta, ela aparecerá aqui.
          </Text>
        </View>
      )}

      {!carregando &&
        consultas.map((consulta) => (
          <View key={consulta.id} style={styles.card}>
            <Text style={styles.specialty}>{consulta.especialidade}</Text>

            <Text style={styles.info}>Médico: {consulta.medico}</Text>
            <Text style={styles.info}>Data: {consulta.data}</Text>
            <Text style={styles.info}>Horário: {consulta.horario}</Text>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => handleCancelAppointment(consulta.id)}
            >
              <Text style={styles.cancelButtonText}>
                Cancelar Consulta
              </Text>
            </TouchableOpacity>
          </View>
        ))}

      <TouchableOpacity
        style={styles.newButton}
        onPress={() => navigation.navigate('ScheduleAppointment')}
      >
        <Text style={styles.newButtonText}>Marcar Nova Consulta</Text>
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
      fontWeight: 'bold',
    },

    title: {
      fontSize: 34,
      fontWeight: 'bold',
      color: colors.text,
      textAlign: 'center',
    },

    subtitle: {
      fontSize: 18,
      color: colors.subtitle,
      marginTop: 8,
    },

    card: {
      backgroundColor: colors.card,
      marginHorizontal: 20,
      marginBottom: 18,
      borderRadius: 20,
      padding: 24,
    },

    specialty: {
      fontSize: 24,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 14,
    },

    info: {
      fontSize: 17,
      color: colors.subtitle,
      marginBottom: 8,
    },

    cancelButton: {
      borderWidth: 1,
      borderColor: '#DC2626',
      padding: 14,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: 15,
    },

    cancelButtonText: {
      color: '#DC2626',
      fontSize: 16,
      fontWeight: 'bold',
    },

    newButton: {
      backgroundColor: colors.primary,
      marginHorizontal: 20,
      padding: 17,
      borderRadius: 14,
      alignItems: 'center',
      marginTop: 10,
    },

    newButtonText: {
      color: '#FFFFFF',
      fontSize: 18,
      fontWeight: 'bold',
    },

    emptyCard: {
      backgroundColor: colors.card,
      marginHorizontal: 20,
      marginBottom: 18,
      borderRadius: 20,
      padding: 24,
      alignItems: 'center',
    },

    emptyTitle: {
      fontSize: 22,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 10,
      textAlign: 'center',
    },

    emptyText: {
      fontSize: 16,
      color: colors.subtitle,
      textAlign: 'center',
      marginHorizontal: 20,
      marginBottom: 20,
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