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
} from 'firebase/firestore';

import { db } from '../services/firebaseConfig';
import { useTheme } from '../contexts/ThemeContext';

type Paciente = {
  id: string;
  nome?: string;
  email?: string;
  cpf?: string;
  dataNascimento?: string;
  tipo?: string;
};

export default function AdminPatientsScreen({ navigation }: any) {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [carregando, setCarregando] = useState(true);

  async function carregarPacientes() {
    try {
      setCarregando(true);

      const snapshot = await getDocs(collection(db, 'usuarios'));

      const lista = snapshot.docs.map((documento) => ({
        id: documento.id,
        ...documento.data(),
      })) as Paciente[];

      const pacientesFiltrados = lista.filter(
        (usuario) => usuario.tipo !== 'admin'
      );

      setPacientes(pacientesFiltrados);
    } catch {
      Alert.alert(
        'Erro',
        'Não foi possível carregar os pacientes.'
      );
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarPacientes();
  }, []);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>◈</Text>

        <Text style={styles.title}>
          Pacientes
        </Text>

        <Text style={styles.subtitle}>
          Pacientes cadastrados no sistema
        </Text>
      </View>

      {carregando ? (
        <Text style={styles.emptyText}>
          Carregando pacientes...
        </Text>
      ) : pacientes.length === 0 ? (
        <Text style={styles.emptyText}>
          Nenhum paciente encontrado.
        </Text>
      ) : (
        pacientes.map((paciente) => (
          <View key={paciente.id} style={styles.card}>
            <Text style={styles.patientName}>
              {paciente.nome || 'Nome não informado'}
            </Text>

            <Text style={styles.info}>
              E-mail: {paciente.email || 'Não informado'}
            </Text>

            <Text style={styles.info}>
              CPF: {paciente.cpf || 'Não informado'}
            </Text>

            <Text style={styles.info}>
              Data de nascimento:{' '}
              {paciente.dataNascimento || 'Não informada'}
            </Text>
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

    patientName: {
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