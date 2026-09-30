import React, { useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/Header';
import { Card, ErrorState, Loading, Pill } from '@/components/ui';
import { FadeIn } from '@/components/FadeIn';
import { leads } from '@/lib/api';
import { colors, radius, spacing } from '@/lib/theme';
import { formatDateTime } from '@/lib/format';

export default function LeadDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [note, setNote] = useState('');

  const query = useQuery({
    queryKey: ['leads', id],
    queryFn: () => leads.get(id),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['leads'] });
  };

  const toggleRead = useMutation({
    mutationFn: (isRead: boolean) => leads.update(id, { isRead }),
    onSuccess: invalidate,
  });

  const saveNote = useMutation({
    mutationFn: () => leads.update(id, { note: note.trim() || null }),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: () => leads.remove(id),
    onSuccess: () => {
      invalidate();
      router.back();
    },
  });

  const lead = query.data?.lead;

  return (
    <View style={styles.root}>
      <Header title="Lead" showBack />
      {query.isLoading ? (
        <Loading />
      ) : query.isError || !lead ? (
        <ErrorState message="Could not load this lead." />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <FadeIn>
            <Card style={styles.card}>
              <View style={styles.headerRow}>
                <View style={styles.avatar}>
                  <Text style={styles.initial}>{lead.name.charAt(0).toUpperCase()}</Text>
                </View>
                <View style={styles.headerBody}>
                  <Text style={styles.name}>{lead.name}</Text>
                  <Text style={styles.email}>{lead.email}</Text>
                </View>
                <Pill
                  label={lead.isRead ? 'Read' : 'Unread'}
                  color={lead.isRead ? colors.success : colors.warning}
                  softColor={lead.isRead ? colors.successSoft : colors.warningSoft}
                />
              </View>

              <Text style={styles.meta}>{formatDateTime(lead.createdAt)}</Text>

              <View style={styles.messageBox}>
                <Text style={styles.message}>{lead.message}</Text>
              </View>

              {lead.note ? (
                <View style={styles.noteBox}>
                  <Text style={styles.noteLabel}>Your note</Text>
                  <Text style={styles.noteText}>{lead.note}</Text>
                </View>
              ) : null}
            </Card>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Add note</Text>
              <TextInput
                value={note}
                onChangeText={setNote}
                placeholder="Write an internal note..."
                placeholderTextColor={colors.textMuted}
                multiline
                style={styles.noteInput}
              />
              <Pressable
                onPress={() => saveNote.mutate()}
                disabled={saveNote.isPending}
                style={[styles.secondaryBtn, saveNote.isPending && { opacity: 0.6 }]}
              >
                <Text style={styles.secondaryBtnText}>Save note</Text>
              </Pressable>
            </View>

            <View style={styles.actions}>
              <Pressable
                onPress={() => toggleRead.mutate(!lead.isRead)}
                style={styles.actionBtn}
              >
                <Ionicons
                  name={lead.isRead ? 'mail-unread-outline' : 'mail-open-outline'}
                  size={18}
                  color={colors.text}
                />
                <Text style={styles.actionText}>
                  {lead.isRead ? 'Mark unread' : 'Mark read'}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => Linking.openURL(`mailto:${lead.email}`)}
                style={styles.actionBtn}
              >
                <Ionicons name="send-outline" size={18} color={colors.text} />
                <Text style={styles.actionText}>Reply</Text>
              </Pressable>

              <Pressable
                onPress={() => remove.mutate()}
                style={[styles.actionBtn, styles.deleteBtn]}
              >
                <Ionicons name="trash-outline" size={18} color={colors.danger} />
                <Text style={[styles.actionText, { color: colors.danger }]}>Delete</Text>
              </Pressable>
            </View>
          </FadeIn>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingBottom: 120 },
  card: { padding: spacing.xl, gap: spacing.md },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: { color: colors.text, fontSize: 20, fontWeight: '700' },
  headerBody: { flex: 1, gap: 2 },
  name: { color: colors.text, fontSize: 18, fontWeight: '700' },
  email: { color: colors.textMuted, fontSize: 13 },
  meta: { color: colors.textMuted, fontSize: 12 },
  messageBox: {
    backgroundColor: colors.surfaceStrong,
    borderRadius: radius.sm,
    padding: spacing.lg,
  },
  message: { color: colors.text, fontSize: 15, lineHeight: 23 },
  noteBox: {
    borderLeftWidth: 2,
    borderLeftColor: colors.accent,
    paddingLeft: spacing.md,
    gap: 2,
  },
  noteLabel: { color: colors.textMuted, fontSize: 11, fontWeight: '600', textTransform: 'uppercase' },
  noteText: { color: colors.textSecondary, fontSize: 13 },
  section: { marginTop: spacing.xl, gap: spacing.sm },
  sectionTitle: { color: colors.text, fontSize: 15, fontWeight: '700' },
  noteInput: {
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.lg,
    color: colors.text,
    minHeight: 90,
    textAlignVertical: 'top',
  },
  secondaryBtn: {
    alignSelf: 'flex-end',
    backgroundColor: colors.surfaceStrong,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  secondaryBtnText: { color: colors.text, fontSize: 14, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xl },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.lg,
  },
  deleteBtn: { borderColor: colors.dangerSoft },
  actionText: { color: colors.text, fontSize: 13, fontWeight: '600' },
});
