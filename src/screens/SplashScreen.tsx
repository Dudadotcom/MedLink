import React, { useEffect } from 'react';

import {
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
} from 'react-native';

import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

import { auth, db } from '../services/firebaseConfig';
import { useTheme } from '../contexts/ThemeContext';

export default function SplashScreen({ navigation }: any) {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setTimeout(async () => {
        if (!user) {
          navigation.reset({
            index: 0,
            routes: [{ name: 'Home' }],
          });
          return;
        }

        try {
          const usuarioRef = doc(db, 'usuarios', user.uid);
          const usuarioSnap = await getDoc(usuarioRef);

          if (usuarioSnap.exists()) {
            const dados = usuarioSnap.data();

            if (dados.tipo === 'admin') {
              navigation.reset({
                index: 0,
                routes: [{ name: 'AdminDashboard' }],
              });
              return;
            }
          }

          navigation.reset({
            index: 0,
            routes: [{ name: 'Dashboard' }],
          });
        } catch {
          navigation.reset({
            index: 0,
            routes: [{ name: 'Login' }],
          });
        }
      }, 1500);
    });

    return unsubscribe;
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>✚</Text>

      <Text style={styles.title}>
        MedLink
      </Text>

      <Text style={styles.subtitle}>
        Cuidando da sua saúde
      </Text>

      <ActivityIndicator
        size="large"
        color={colors.primary}
        style={styles.loading}
      />
    </View>
  );
}

function createStyles(colors: any) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    },

    logo: {
      fontSize: 64,
      color: colors.primary,
      fontWeight: 'bold',
      marginBottom: 16,
    },

    title: {
      fontSize: 38,
      fontWeight: 'bold',
      color: colors.text,
    },

    subtitle: {
      fontSize: 17,
      color: colors.subtitle,
      marginTop: 8,
    },

    loading: {
      marginTop: 32,
    },
  });
}