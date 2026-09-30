import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { LineChart } from 'react-native-gifted-charts';
import { Header } from '@/components/Header';
import { Card, EmptyState, SectionTitle, Skeleton, StatCard } from '@/components/ui';
import { FadeIn } from '@/components/FadeIn';
import { analytics, clicks } from '@/lib/api';
import { colors, radius, spacing } from '@/lib/theme';

export default function AnalyticsScreen() {
  const stats = useQuery({ queryKey: ['analytics', 'stats'], queryFn: () => analytics.stats(30) });
  const clickStats = useQuery({ queryKey: ['clicks', 'stats'], queryFn: clicks.stats });

  const loading = stats.isLoading || clickStats.isLoading;

  const chartData = (stats.data?.series ?? []).map((point) => ({
    value: point.count,
    label: new Date(point.day).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
  }));

  const topPages = (stats.data?.topPages ?? []).filter((p) => p.page);
  const maxPages = Math.max(1, ...topPages.map((p) => p._count._all));
  const referrers = (stats.data?.referrers ?? []).filter((r) => r.referrer);
  const maxRef = Math.max(1, ...referrers.map((r) => r._count._all));
  const topClicks = clickStats.data?.topTargets ?? [];
  const maxClicks = Math.max(1, ...topClicks.map((c) => c._count._all));

  return (
    <View style={styles.root}>
      <Header title="Stats" subtitle="Traffic & engagement" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={stats.isRefetching || clickStats.isRefetching}
            onRefresh={() => {
              stats.refetch();
              clickStats.refetch();
            }}
            tintColor={colors.accent}
          />
        }
      >
        <View style={styles.statsGrid}>
          <FadeIn style={styles.statCol}>
            <StatCard icon="eye" label="Page views" value={stats.data?.pageviews ?? '—'} accent={colors.accent} soft={colors.accentSoft} />
          </FadeIn>
          <FadeIn delay={60} style={styles.statCol}>
            <StatCard icon="person" label="Visitors" value={stats.data?.visitors ?? '—'} accent={colors.success} soft={colors.successSoft} />
          </FadeIn>
        </View>

        <View style={styles.section}>
          <SectionTitle>Page views — last 30 days</SectionTitle>
          <Card glow style={styles.chartCard}>
            {loading ? (
              <Skeleton style={styles.chartSkeleton} />
            ) : chartData.length === 0 ? (
              <EmptyState icon="pulse-outline" title="No data yet" />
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
          <SectionTitle>Top pages</SectionTitle>
          <Card style={styles.listCard}>
            {loading ? (
              <Skeleton style={styles.listSkeleton} />
            ) : topPages.length === 0 ? (
              <EmptyState icon="document-outline" title="No page data" />
            ) : (
              topPages.map((p, i) => (
                <View key={i} style={[styles.barRow, i > 0 && styles.barDivider]}>
                  <View style={styles.barLabelRow}>
                    <Text style={styles.barLabel} numberOfLines={1}>
                      {p.page}
                    </Text>
                    <Text style={styles.barValue}>{p._count._all}</Text>
                  </View>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        { width: `${Math.round((p._count._all / maxPages) * 100)}%` },
                      ]}
                    />
                  </View>
                </View>
              ))
            )}
          </Card>
        </View>

        <View style={styles.section}>
          <SectionTitle>Top referrers</SectionTitle>
          <Card style={styles.listCard}>
            {loading ? (
              <Skeleton style={styles.listSkeleton} />
            ) : referrers.length === 0 ? (
              <EmptyState icon="link-outline" title="No referrer data" />
            ) : (
              referrers.map((r, i) => (
                <View key={i} style={[styles.barRow, i > 0 && styles.barDivider]}>
                  <View style={styles.barLabelRow}>
                    <Text style={styles.barLabel} numberOfLines={1}>
                      {r.referrer}
                    </Text>
                    <Text style={styles.barValue}>{r._count._all}</Text>
                  </View>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        { width: `${Math.round((r._count._all / maxRef) * 100)}%` },
                      ]}
                    />
                  </View>
                </View>
              ))
            )}
          </Card>
        </View>

        <View style={styles.section}>
          <SectionTitle>Top clicks</SectionTitle>
          <Card style={styles.listCard}>
            {loading ? (
              <Skeleton style={styles.listSkeleton} />
            ) : topClicks.length === 0 ? (
              <EmptyState icon="flash-outline" title="No clicks yet" />
            ) : (
              topClicks.map((c, i) => (
                <View key={i} style={[styles.barRow, i > 0 && styles.barDivider]}>
                  <View style={styles.barLabelRow}>
                    <Text style={styles.barLabel} numberOfLines={1}>
                      {c.target}
                    </Text>
                    <Text style={styles.barValue}>{c._count._all}</Text>
                  </View>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        styles.clickFill,
                        { width: `${Math.round((c._count._all / maxClicks) * 100)}%` },
                      ]}
                    />
                  </View>
                </View>
              ))
            )}
          </Card>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingBottom: 120 },
  statsGrid: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
  statCol: { flex: 1 },
  section: { marginTop: spacing.lg },
  chartCard: { padding: spacing.lg, paddingTop: spacing.xl },
  chartSkeleton: { height: 180, borderRadius: 8 },
  axisText: { color: colors.textMuted, fontSize: 10 },
  listCard: { padding: spacing.lg },
  listSkeleton: { height: 120, borderRadius: 8 },
  barRow: { paddingVertical: spacing.md },
  barDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  barLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.md,
  },
  barLabel: { color: colors.textSecondary, fontSize: 13, flex: 1 },
  barValue: { color: colors.text, fontSize: 13, fontWeight: '700' },
  barTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.surfaceStrong,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: colors.accent,
  },
  clickFill: { backgroundColor: colors.success },
});
