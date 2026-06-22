import React, { useEffect, useState } from 'react';

import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  collection,
  getDocs,
} from 'firebase/firestore';

import { db } from '../services/firebaseConfig';
import { useTheme } from '../contexts/ThemeContext';

export default function AdminDashboardScreen({ navigation }: any) {
  const { theme, colors, toggleTheme } = useTheme();
  const styles = createStyles(colors);

  const [totalPacientes, setTotalPacientes] = useState(0);
  const [totalMedicos, setTotalMedicos] = useState(0);
  const [consultasAgendadas, setConsultasAgendadas] = useState(0);
  const [consultasCanceladas, setConsultasCanceladas] = useState(0);

  async function carregarEstatisticas() {
    try {
      const usuariosSnapshot = await getDocs(collection(db, 'usuarios'));
      const medicosSnapshot = await getDocs(collection(db, 'medicos'));
      const consultasSnapshot = await getDocs(collection(db, 'consultas'));

      const usuarios = usuariosSnapshot.docs.map((doc) => doc.data());
      const consultas = consultasSnapshot.docs.map((doc) => doc.data());

      const pacientes = usuarios.filter(
        (usuario: any) => usuario.tipo !== 'admin'
      );

      const agendadas = consultas.filter(
        (consulta: any) => consulta.status === 'agendada'
      );

      const canceladas = consultas.filter(
        (consulta: any) => consulta.status === 'cancelada'
      );

      setTotalPacientes(pacientes.length);
      setTotalMedicos(medicosSnapshot.size);
      setConsultasAgendadas(agendadas.length);
      setConsultasCanceladas(canceladas.length);
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => {
    carregarEstatisticas();
  }, []);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>◇</Text>

        <Text style={styles.title}>
          Painel Admin
        </Text>

        <Text style={styles.subtitle}>
          Gerencie a clínica Saúde&Vida
        </Text>
      </View>

      <TouchableOpacity
        style={styles.themeButton}
        onPress={toggleTheme}
        >
        <Text style={styles.themeButtonText}>
            {theme === 'light' ? '☾' : '☀︎'}
        </Text>
        </TouchableOpacity>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          Consultas
        </Text>

        <Text style={styles.cardText}>
          Visualize e acompanhe as consultas agendadas pelos pacientes.
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('AdminAppointments')}
        >
          <Text style={styles.buttonText}>
            Ver Consultas
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          Pacientes
        </Text>

        <Text style={styles.cardText}>
          Consulte os pacientes cadastrados no sistema.
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('AdminPatients')}
        >
          <Text style={styles.buttonText}>
            Ver Pacientes
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          Médicos e Especialidades
        </Text>

        <Text style={styles.cardText}>
          Cadastre e gerencie médicos, especialidades e disponibilidade.
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('AdminDoctors')}
        >
          <Text style={styles.buttonText}>
            Gerenciar
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsSection}>
        <Text style={styles.statsTitle}>
          Resumo Geral
        </Text>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {totalPacientes}
            </Text>

            <Text style={styles.statLabel}>
              Pacientes
            </Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {totalMedicos}
            </Text>

            <Text style={styles.statLabel}>
              Médicos
            </Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {consultasAgendadas}
            </Text>

            <Text style={styles.statLabel}>
              Agendadas
            </Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {consultasCanceladas}
            </Text>

            <Text style={styles.statLabel}>
              Canceladas
            </Text>
          </View>
        </View>
      </View>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.navigate('Login')}
      >
        <Text style={styles.backText}>
          Sair do painel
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
      marginBottom: 20,
      borderRadius: 20,
      padding: 24,
    },

    cardTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 10,
    },

    cardText: {
      fontSize: 16,
      color: colors.subtitle,
      marginBottom: 20,
      lineHeight: 24,
    },

    button: {
      backgroundColor: colors.primary,
      padding: 15,
      borderRadius: 12,
      alignItems: 'center',
    },

    buttonText: {
      color: '#FFFFFF',
      fontSize: 17,
      fontWeight: 'bold',
    },

    statsSection: {
      marginHorizontal: 20,
      marginBottom: 20,
    },

    statsTitle: {
      fontSize: 26,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 15,
    },

    statsContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
    },

    statCard: {
      width: '48%',
      backgroundColor: colors.card,
      borderRadius: 18,
      padding: 20,
      marginBottom: 12,
      alignItems: 'center',
    },

    statNumber: {
      fontSize: 32,
      fontWeight: 'bold',
      color: colors.primary,
    },

    statLabel: {
      marginTop: 8,
      fontSize: 15,
      fontWeight: '600',
      color: colors.subtitle,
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

    themeButton: {
  borderWidth: 1,
  borderColor: colors.primary,
  width: 42,
  height: 42,
  borderRadius: 12,
  alignItems: 'center',
  justifyContent: 'center',
  marginTop: 18,
},

themeButtonText: {
  color: colors.primary,
  fontSize: 20,
  fontWeight: 'bold',
},
  });
}