import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';

import {
  doc,
  getDoc,
} from 'firebase/firestore';

import { auth, db } from '../services/firebaseConfig';
import { useTheme } from '../contexts/ThemeContext';

export default function DashboardScreen({ navigation }: any) {
  const { theme, colors, toggleTheme } = useTheme();
  const styles = createStyles(colors);

  const [nomeUsuario, setNomeUsuario] = useState('');

  async function carregarNomeUsuario() {
    try {
      if (!auth.currentUser) {
        return;
      }

      const usuarioRef = doc(db, 'usuarios', auth.currentUser.uid);
      const usuarioSnap = await getDoc(usuarioRef);

      if (usuarioSnap.exists()) {
        const dados = usuarioSnap.data();

        if (dados.nome) {
          const primeiroNome = dados.nome.split(' ')[0];
          setNomeUsuario(primeiroNome);
        }
      }
    } catch {
      setNomeUsuario('');
    }
  }

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      carregarNomeUsuario();
    });

    return unsubscribe;
  }, [navigation]);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>✚</Text>

        <Text style={styles.title}>
          Saúde&Vida
        </Text>

        <Text style={styles.subtitle}>
          {nomeUsuario ? `Olá, ${nomeUsuario}` : 'Olá'}
        </Text>

        <View style={styles.navbar}>
          <TouchableOpacity style={styles.navItem}>
            <Text style={styles.navTextActive}>Início</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.navItem}
            onPress={() => navigation.navigate('MyAppointments')}
          >
            <Text style={styles.navText}>Consultas</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.navItem}
            onPress={() => navigation.navigate('Profile')}
          >
            <Text style={styles.navText}>Perfil</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.themeButton}
            onPress={toggleTheme}
          >
            <Text style={styles.themeButtonText}>
              {theme === 'light' ? '☾' : '☀︎'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          Agendar Consulta
        </Text>

        <Text style={styles.cardText}>
          Escolha especialidade, médico, data e horário disponível.
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('ScheduleAppointment')}
        >
          <Text style={styles.buttonText}>
            Marcar Consulta
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>
          Clínica Saúde&Vida
        </Text>

        <Text style={styles.infoText}>
          Endereço: Rua das Flores, 123
        </Text>

        <Text style={styles.infoText}>
          Atendimento: Segunda a Sexta
        </Text>

        <Text style={styles.infoText}>
          Horário: 08:00 às 18:00
        </Text>

        <Text style={styles.infoText}>
          Telefone: (21) 4000-1234
        </Text>
      </View>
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
      paddingBottom: 24,
      paddingHorizontal: 20,
    },

    logo: {
      fontSize: 54,
      marginBottom: 12,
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
      marginBottom: 22,
    },

    navbar: {
      flexDirection: 'row',
      backgroundColor: colors.card,
      borderRadius: 14,
      padding: 5,
      width: '100%',
      alignItems: 'center',
    },

    navItem: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: 11,
      borderRadius: 10,
    },

    navText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.subtitle,
    },

    navTextActive: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.primary,
    },

    themeButton: {
      borderWidth: 1,
      borderColor: colors.primary,
      width: 38,
      height: 38,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: 4,
    },

    themeButtonText: {
      color: colors.primary,
      fontSize: 18,
      fontWeight: '700',
    },

    card: {
      backgroundColor: colors.card,
      marginHorizontal: 20,
      marginBottom: 20,
      borderRadius: 20,
      padding: 25,
      elevation: 3,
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

    infoCard: {
      backgroundColor: colors.card,
      marginHorizontal: 20,
      borderRadius: 20,
      padding: 25,
      marginBottom: 20,
    },

    infoTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 15,
    },

    infoText: {
      fontSize: 16,
      color: colors.subtitle,
      marginBottom: 8,
    },
  });
}