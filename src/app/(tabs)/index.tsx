import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { LineChart } from 'react-native-gifted-charts';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/Header';
import {
  Card,
  EmptyState,
  Pill,
  Screen,
  SectionTitle,
  Skeleton,
  StatCard,
} from '@/components/ui';
import { FadeIn } from '@/components/FadeIn';
import { analytics, clicks, leads } from '@/lib/api';
import { colors, spacing } from '@/lib/theme';
import { timeAgo } from '@/lib/format';

export default function DashboardScreen() {
  const router = useRouter();

  const leadStats = useQuery({ queryKey: ['leads', 'stats'], queryFn: leads.stats });
  const recentLeads = useQuery({
    queryKey: ['leads', 'recent'],
    queryFn: () => leads.list({ page: 1, limit: 5 }),
  });
  const analyticsStats = useQuery({ queryKey: ['analytics', 'stats'], queryFn: () => analytics.stats(30) });
  const clickStats = useQuery({ queryKey: ['clicks', 'stats'], queryFn: clicks.stats });

  const chartData = (analyticsStats.data?.series ?? []).map((point) => ({
    value: point.count,
    label: formatDay(point.day),
  }));

  const loading = leadStats.isLoading || recentLeads.isLoading || analyticsStats.isLoading;

  return (
    <View style={styles.root}>
      <Header title="Dashboard" subtitle="Your portfolio at a glance" />
      <Screen>
        <View style={styles.statsGrid}>
          <FadeIn style={styles.statCol}>
            <StatCard
              icon="mail"
              label="Total leads"
              value={leadStats.data?.total ?? '—'}
            />
          </FadeIn>
          <FadeIn delay={60} style={styles.statCol}>
            <StatCard
              icon="mail-unread"
              label="Unread"
              value={leadStats.data?.unread ?? '—'}
              accent={colors.warning}
              soft={colors.warningSoft}
            />
          </FadeIn>
        </View>

        <View style={styles.statsGrid}>
          <FadeIn delay={90} style={styles.statCol}>
            <StatCard
              icon="eye"
              label="Page views"
              value={analyticsStats.data?.pageviews ?? '—'}
              accent={colors.success}
              soft={colors.successSoft}
            />
          </FadeIn>
          <FadeIn delay={120} style={styles.statCol}>
            <StatCard
              icon="flash"
              label="Clicks"
              value={clickStats.data?.total ?? '—'}
              accent={colors.accent}
              soft={colors.accentSoft}
            />
          </FadeIn>
        </View>

        <View style={styles.section}>
          <SectionTitle>Traffic — last 30 days</SectionTitle>
          <Card glow style={styles.chartCard}>
            {loading ? (
              <Skeleton style={styles.chartSkeleton} />
            ) : chartData.length === 0 ? (
              <EmptyState
                icon="pulse-outline"
                title="No views yet"
                subtitle="Traffic appears here once visitors land on your portfolio."
              />
            ) : (
              <LineChart
                data={chartData}
                height={180}
                thickness={2.5}
                color={colors.accent}
                startFillColor={colors.accentSoft}
                endFillColor="rgba(129,140,248,0)"
                startOpacity={0.4}
                endOpacity={0}
                noOfSections={4}
                yAxisColor="transparent"
                xAxisColor={colors.border}
                rulesColor={colors.border}
                hideDataPoints
                yAxisTextStyle={styles.axisText}
                xAxisLabelTextStyle={styles.axisText}
                initialSpacing={0}
                spacing={28}
              />
            )}
          </Card>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <SectionTitle>Recent leads</SectionTitle>
            <Pressable onPress={() => router.push('/leads')} hitSlop={8}>
              <Text style={styles.seeAll}>See all</Text>
            </Pressable>
          </View>

          {recentLeads.isLoading ? (
            <Card style={styles.listCard}>
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} style={styles.leadSkeleton} />
              ))}
            </Card>
          ) : recentLeads.data && recentLeads.data.data.length > 0 ? (
            <Card style={styles.listCard}>
              {recentLeads.data.data.map((lead, i) => (
                <Pressable
                  key={lead.id}
                  onPress={() => router.push(`/lead/${lead.id}`)}
                  style={[styles.leadRow, i > 0 && styles.leadDivider]}
                >
                  <View style={styles.leadAvatar}>
                    <Text style={styles.leadInitial}>{lead.name.charAt(0).toUpperCase()}</Text>
                  </View>
                  <View style={styles.leadBody}>
                    <View style={styles.leadTop}>
                      <Text style={styles.leadName} numberOfLines={1}>
                        {lead.name}
                      </Text>
                      <Text style={styles.leadTime}>{timeAgo(lead.createdAt)}</Text>
                    </View>
                    <Text style={styles.leadMessage} numberOfLines={1}>
                      {lead.message}
                    </Text>
                  </View>
                  {!lead.isRead ? <View style={styles.unreadDot} /> : null}
                </Pressable>
              ))}
            </Card>
          ) : (
            <EmptyState
              icon="mail-open-outline"
              title="No leads yet"
              subtitle="New messages from your contact form will show up here."
            />
          )}
        </View>
      </Screen>
    </View>
  );
}

function formatDay(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  statsGrid: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
  statCol: { flex: 1 },
  section: { marginTop: spacing.lg },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  seeAll: { color: colors.accent, fontSize: 13, fontWeight: '600' },
  chartCard: { padding: spacing.lg, paddingTop: spacing.xl },
  chartSkeleton: { height: 180, borderRadius: 8 },
  axisText: { color: colors.textMuted, fontSize: 10 },
  listCard: { paddingHorizontal: spacing.lg },
  leadSkeleton: { height: 60, marginVertical: spacing.sm },
  leadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
  },
  leadDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  leadAvatar: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.surfaceStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  leadInitial: { color: colors.text, fontSize: 16, fontWeight: '700' },
  leadBody: { flex: 1, gap: 3 },
  leadTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  leadName: { color: colors.text, fontSize: 14, fontWeight: '600', flex: 1 },
  leadTime: { color: colors.textMuted, fontSize: 11 },
  leadMessage: { color: colors.textMuted, fontSize: 13 },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
});
