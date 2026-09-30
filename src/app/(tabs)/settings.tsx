import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/Header';
import { Card, PressableScale, Screen, SectionTitle } from '@/components/ui';
import { FadeIn } from '@/components/FadeIn';
import { useAuth } from '@/lib/auth-store';
import { API_URL } from '@/lib/api';
import { registerForPushNotifications } from '@/lib/notifications';
import { colors, radius, spacing } from '@/lib/theme';

export default function SettingsScreen() {
  const router = useRouter();
  const { email, clear } = useAuth();
  const [pushState, setPushState] = useState<'idle' | 'registering' | 'done' | 'denied'>('idle');

  const enablePush = async () => {
    setPushState('registering');
    const token = await registerForPushNotifications();
    setPushState(token ? 'done' : 'denied');
  };

  const signOut = () => {
    clear();
    router.replace('/(auth)/login');
  };

  return (
    <View style={styles.root}>
      <Header title="Settings" />
      <Screen>
        <FadeIn>
          <Card style={styles.profile}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{(email ?? 'A').charAt(0).toUpperCase()}</Text>
            </View>
            <View style={styles.profileBody}>
              <Text style={styles.profileName}>Admin</Text>
              <Text style={styles.profileEmail}>{email}</Text>
            </View>
          </Card>

          <View style={styles.section}>
            <SectionTitle>Notifications</SectionTitle>
            <Card style={styles.card}>
              <View style={styles.row}>
                <View style={styles.rowIcon}>
                  <Ionicons name="notifications-outline" size={18} color={colors.accent} />
                </View>
                <View style={styles.rowBody}>
                  <Text style={styles.rowTitle}>Push notifications</Text>
                  <Text style={styles.rowSubtitle}>
                    {pushState === 'done'
                      ? 'Enabled — you will be alerted on new leads.'
                      : pushState === 'denied'
                      ? 'Permission denied.'
                      : 'Get alerted when a new lead arrives.'}
                  </Text>
                </View>
                <PressableScale onPress={enablePush} disabled={pushState === 'registering' || pushState === 'done'}>
                  <View style={styles.toggle}>
                    <Text style={styles.toggleText}>
                      {pushState === 'done' ? 'On' : pushState === 'registering' ? '...' : 'Enable'}
                    </Text>
                  </View>
                </PressableScale>
              </View>
            </Card>
          </View>

          <View style={styles.section}>
            <SectionTitle>About</SectionTitle>
            <Card style={styles.card}>
              <View style={styles.row}>
                <View style={styles.rowIcon}>
                  <Ionicons name="server-outline" size={18} color={colors.success} />
                </View>
                <View style={styles.rowBody}>
                  <Text style={styles.rowTitle}>API</Text>
                  <Text style={styles.rowSubtitle} numberOfLines={1}>
                    {API_URL}
                  </Text>
                </View>
              </View>
              <View style={[styles.row, styles.rowDivider]}>
                <View style={styles.rowIcon}>
                  <Ionicons name="phone-portrait-outline" size={18} color={colors.warning} />
                </View>
                <View style={styles.rowBody}>
                  <Text style={styles.rowTitle}>Version</Text>
                  <Text style={styles.rowSubtitle}>1.0.0</Text>
                </View>
              </View>
            </Card>
          </View>

          <Pressable style={styles.signOut} onPress={signOut}>
            <Ionicons name="log-out-outline" size={18} color={colors.danger} />
            <Text style={styles.signOutText}>Sign out</Text>
          </Pressable>
        </FadeIn>
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: colors.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: colors.bg, fontSize: 22, fontWeight: '800' },
  profileBody: { gap: 2 },
  profileName: { color: colors.text, fontSize: 18, fontWeight: '700' },
  profileEmail: { color: colors.textMuted, fontSize: 13 },
  section: { marginTop: spacing.xl },
  card: { paddingHorizontal: spacing.lg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
  },
  rowDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  rowIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.surfaceStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBody: { flex: 1, gap: 2 },
  rowTitle: { color: colors.text, fontSize: 14, fontWeight: '600' },
  rowSubtitle: { color: colors.textMuted, fontSize: 12 },
  toggle: {
    backgroundColor: colors.surfaceStrong,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  toggleText: { color: colors.text, fontSize: 12, fontWeight: '600' },
  signOut: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.xxl,
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    paddingVertical: spacing.lg,
  },
  signOutText: { color: colors.danger, fontSize: 15, fontWeight: '700' },
});
