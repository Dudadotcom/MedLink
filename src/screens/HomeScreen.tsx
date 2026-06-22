import { StatusBar } from 'expo-status-bar';

import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { useTheme } from '../contexts/ThemeContext';

export default function HomeScreen({ navigation }: any) {
  const { theme, colors, toggleTheme } = useTheme();
  const styles = createStyles(colors, theme);

  return (
    <ScrollView style={styles.container}>
      <StatusBar style={theme === 'light' ? 'dark' : 'light'} />

      <View style={styles.header}>
        <Text style={styles.logoTitle}>MedLink</Text>

        <TouchableOpacity
          style={styles.themeButton}
          onPress={toggleTheme}
        >
          <Text style={styles.themeButtonText}>
            {theme === 'light' ? '☾' : '☀︎'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.loginButton}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.loginText}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.registerButton}
          onPress={() => navigation.navigate('Register')}
        >
          <Text style={styles.registerText}>Cadastro</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.hero}>
        <Text style={styles.heroTitle}>
          Agende suas consultas com facilidade
        </Text>

        <Text style={styles.heroSubtitle}>
          MedLink torna o agendamento de consultas médicas rápido, prático e seguro.
          Acesse profissionais de saúde qualificados em poucos cliques.
        </Text>

        <View style={styles.heroButtons}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => navigation.navigate('Register')}
          >
            <Text style={styles.primaryText}>Começar Agora</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.outlineButton}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.outlineText}>Já tem conta?</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Por que escolher MedLink?</Text>

        <View style={styles.card}>
          <Text style={styles.icon}>✦</Text>
          <Text style={styles.cardTitle}>Agendamento Rápido</Text>
          <Text style={styles.cardText}>
            Reserve sua consulta em menos de 2 minutos
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.icon}>◷</Text>
          <Text style={styles.cardTitle}>Disponibilidade 24/7</Text>
          <Text style={styles.cardText}>
            Acesse o app a qualquer hora, de qualquer lugar
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.icon}>◇</Text>
          <Text style={styles.cardTitle}>Segurança de Dados</Text>
          <Text style={styles.cardText}>
            Seus dados médicos protegidos com segurança
          </Text>
        </View>
      </View>

      <View style={styles.cta}>
        <Text style={styles.ctaTitle}>Pronto para começar?</Text>

        <Text style={styles.ctaText}>
          Crie sua conta agora e tenha acesso a uma rede de profissionais de saúde.
        </Text>

        <TouchableOpacity
          style={styles.ctaButton}
          onPress={() => navigation.navigate('Register')}
        >
          <Text style={styles.ctaButtonText}>
            Criar Conta Gratuitamente
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerTitle}>MedLink</Text>
        <Text style={styles.footerText}>Agendamento médico simplificado</Text>

        <Text style={styles.footerSubtitle}>Produto</Text>
        <Text style={styles.footerText}>Recursos</Text>
        <Text style={styles.footerText}>Preços</Text>

        <Text style={styles.footerSubtitle}>Empresa</Text>
        <Text style={styles.footerText}>Sobre</Text>
        <Text style={styles.footerText}>Contato</Text>
      </View>
    </ScrollView>
  );
}

function createStyles(colors: any, theme: string) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    header: {
      backgroundColor: colors.card,
      paddingTop: 56,
      paddingHorizontal: 20,
      paddingBottom: 22,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },

    logoTitle: {
        flex: 1,
        fontSize: 30,
        fontWeight: 'bold',
        color: colors.text,
    },

    themeButton: {
      width: 42,
      height: 42,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },

    themeButtonText: {
      color: colors.primary,
      fontSize: 18,
      fontWeight: 'bold',
    },

    loginButton: {
      borderWidth: 1,
      borderColor: colors.primary,
      paddingVertical: 10,
      paddingHorizontal: 14,
      borderRadius: 10,
    },

    loginText: {
      color: colors.primary,
      fontWeight: '600',
    },

    registerButton: {
      backgroundColor: colors.primary,
      paddingVertical: 11,
      paddingHorizontal: 14,
      borderRadius: 10,
    },

    registerText: {
      color: '#FFFFFF',
      fontWeight: '600',
    },

    hero: {
      backgroundColor: colors.background,
      paddingHorizontal: 24,
      paddingVertical: 56,
    },

    heroTitle: {
      fontSize: 42,
      lineHeight: 50,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 24,
    },

    heroSubtitle: {
      fontSize: 20,
      lineHeight: 32,
      color: colors.subtitle,
      marginBottom: 36,
    },

    heroButtons: {
      flexDirection: 'row',
      gap: 14,
    },

    primaryButton: {
      flex: 1,
      backgroundColor: colors.primary,
      paddingVertical: 15,
      borderRadius: 10,
      alignItems: 'center',
    },

    primaryText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },

    outlineButton: {
      flex: 1,
      borderWidth: 1,
      borderColor: colors.primary,
      paddingVertical: 15,
      borderRadius: 10,
      alignItems: 'center',
    },

    outlineText: {
      color: colors.primary,
      fontSize: 16,
      fontWeight: '600',
    },

    section: {
      paddingHorizontal: 24,
      paddingTop: 56,
      paddingBottom: 32,
      backgroundColor: colors.card,
    },

    sectionTitle: {
      fontSize: 36,
      lineHeight: 42,
      fontWeight: 'bold',
      textAlign: 'center',
      color: colors.text,
      marginBottom: 36,
    },

    card: {
      backgroundColor: colors.input,
      borderRadius: 16,
      padding: 32,
      alignItems: 'center',
      marginBottom: 28,
      borderWidth: 1,
      borderColor: colors.border,
      elevation: theme === 'light' ? 3 : 0,
    },

    icon: {
      fontSize: 42,
      marginBottom: 20,
      color: colors.primary,
    },

    cardTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 12,
      textAlign: 'center',
    },

    cardText: {
      fontSize: 17,
      color: colors.subtitle,
      textAlign: 'center',
      lineHeight: 26,
    },

    cta: {
      backgroundColor: theme === 'light' ? '#EFFDF5' : colors.background,
      paddingHorizontal: 24,
      paddingVertical: 54,
      alignItems: 'center',
    },

    ctaTitle: {
      fontSize: 36,
      lineHeight: 42,
      fontWeight: 'bold',
      color: colors.text,
      textAlign: 'center',
      marginBottom: 18,
    },

    ctaText: {
      fontSize: 20,
      lineHeight: 30,
      color: colors.subtitle,
      textAlign: 'center',
      marginBottom: 28,
    },

    ctaButton: {
      backgroundColor: colors.primary,
      paddingVertical: 16,
      paddingHorizontal: 24,
      borderRadius: 10,
      width: '100%',
      alignItems: 'center',
    },

    ctaButtonText: {
      color: '#FFFFFF',
      fontSize: 17,
      fontWeight: '600',
    },

    footer: {
      backgroundColor: theme === 'light' ? '#1F2937' : '#030712',
      padding: 28,
    },

    footerTitle: {
      color: '#FFFFFF',
      fontSize: 26,
      fontWeight: 'bold',
      marginBottom: 16,
    },

    footerSubtitle: {
      color: '#FFFFFF',
      fontSize: 22,
      fontWeight: 'bold',
      marginTop: 24,
      marginBottom: 12,
    },

    footerText: {
      color: '#D1D5DB',
      fontSize: 18,
      marginBottom: 10,
    },
  });
}