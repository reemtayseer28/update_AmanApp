import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../../constants/api';


const { width } = Dimensions.get('window');

const typeColors: any = {
  'سرقة': '#8e44ad',
  'حريق': '#e74c3c',
  'حادث مروري': '#2980b9',
  'جرائم إلكترونية': '#16a085',
  'إزعاج': '#e67e22',
  'أخرى': '#95a5a6',
};

const days = ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

export default function StatisticsScreen() {
  const router = useRouter();
  const [reports, setReports] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('الكل');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const [reportsRes, usersRes] = await Promise.all([
        fetch(`${API_URL}/reports/all`, { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch(`${API_URL}/admin/users`, { headers: { 'Authorization': `Bearer ${token}` } }),

      ]);
      const reportsData = await reportsRes.json();
      const usersData = await usersRes.json();
      if (reportsRes.ok) setReports(reportsData.reports);
      if (usersRes.ok) setUsers(usersData.users);
    } catch (e) {
      console.log('فشل جلب البيانات');
    } finally {
      setLoading(false);
    }
  };

  // إحصائيات
  const stats = {
    total: reports.length,
    pending: reports.filter(r => r.status === 'قيد المراجعة' || r.status === 'قيد المعالجة').length,
    done: reports.filter(r => r.status === 'مغلق' || r.status === 'تم الحل').length,
    urgent: reports.filter(r => r.priority === 'مرتفعة').length,
    solveRate: reports.length > 0 ? Math.round((reports.filter(r => r.status === 'مغلق' || r.status === 'تم الحل').length / reports.length) * 100) : 0,
  };

  // توزيع حسب النوع
  const typeStats = Object.entries(
    reports.reduce((acc: any, r) => {
      acc[r.type] = (acc[r.type] || 0) + 1;
      return acc;
    }, {})
  ).sort((a: any, b: any) => b[1] - a[1]);

  // البلاغات حسب اليوم (آخر 7 أيام)
  const weeklyStats = days.map((day, i) => {
    const count = reports.filter(r => {
      const d = new Date(r.created_at);
      return d.getDay() === i;
    }).length;
    return { day, count };
  });

  const maxWeekly = Math.max(...weeklyStats.map(w => w.count), 1);

  // إحصائيات المستخدمين
  const userStats = {
    total: users.length,
    citizens: users.filter(u => u.type === 'مواطن').length,
    officers: users.filter(u => u.type === 'ضابط').length,
    admins: users.filter(u => u.type === 'مشرف').length,
  };

  // آخر النشاطات
  const recentReports = [...reports]
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .slice(0, 5);

  // أكثر منطقة نشاطاً
  const locationStats = Object.entries(
    reports.reduce((acc: any, r) => {
      if (r.location) acc[r.location] = (acc[r.location] || 0) + 1;
      return acc;
    }, {})
  ).sort((a: any, b: any) => b[1] - a[1]).slice(0, 3);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.replace('/admin-dashboard' as any)}>
            <Text style={styles.backBtn}>→ رجوع</Text>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>📊 الإحصائيات والتقارير</Text>
            <Text style={styles.headerDesc}>لوحة تحليل بيانات النظام</Text>
          </View>
        </View>

        {/* فلتر زمني */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow} contentContainerStyle={{ paddingHorizontal: 12, gap: 8 }}>
          {['الكل', 'اليوم', 'هذا الأسبوع', 'هذا الشهر'].map(f => (
            <TouchableOpacity
              key={f}
              style={[styles.filterBtn, activeFilter === f && styles.filterBtnActive]}
              onPress={() => setActiveFilter(f)}
            >
              <Text style={[styles.filterText, activeFilter === f && styles.filterTextActive]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Top Cards */}
        <View style={styles.topCards}>
          <View style={[styles.topCard, { borderTopColor: '#1a3a6e' }]}>
            <Text style={styles.topCardNum}>{stats.total}</Text>
            <Text style={styles.topCardIcon}>🚨</Text>
            <Text style={styles.topCardLabel}>إجمالي البلاغات</Text>
          </View>
          <View style={[styles.topCard, { borderTopColor: '#e67e22' }]}>
            <Text style={styles.topCardNum}>{stats.pending}</Text>
            <Text style={styles.topCardIcon}>🟠</Text>
            <Text style={styles.topCardLabel}>قيد المعالجة</Text>
          </View>
          <View style={[styles.topCard, { borderTopColor: '#27ae60' }]}>
            <Text style={styles.topCardNum}>{stats.done}</Text>
            <Text style={styles.topCardIcon}>🟢</Text>
            <Text style={styles.topCardLabel}>المنجزة</Text>
          </View>
          <View style={[styles.topCard, { borderTopColor: '#e74c3c' }]}>
            <Text style={styles.topCardNum}>{stats.urgent}</Text>
            <Text style={styles.topCardIcon}>🔴</Text>
            <Text style={styles.topCardLabel}>العاجلة</Text>
          </View>
        </View>

        {/* نسبة الحل */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>نسبة حل البلاغات</Text>
          <View style={styles.solveRateCard}>
            <View style={styles.solveRateCircle}>
              <Text style={styles.solveRateNum}>{stats.solveRate}%</Text>
              <Text style={styles.solveRateLabel}>تم الحل</Text>
            </View>
            <View style={styles.solveRateBar}>
              <View style={styles.solveBarBg}>
                <View style={[styles.solveBarFill, { width: `${stats.solveRate}%` as any }]} />
              </View>
              <Text style={styles.solveBarText}>{stats.done} من {stats.total} بلاغ</Text>
            </View>
          </View>
        </View>

        {/* توزيع حسب النوع */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🥧 توزيع البلاغات حسب النوع</Text>
          {typeStats.length === 0 ? (
            <Text style={styles.emptyText}>لا توجد بيانات</Text>
          ) : (
            typeStats.map(([type, count]: any) => {
              const color = typeColors[type] || '#95a5a6';
              const pct = Math.round((count / stats.total) * 100);
              return (
                <View key={type} style={styles.typeRow}>
                  <Text style={styles.typePct}>{pct}%</Text>
                  <View style={styles.typeBarBg}>
                    <View style={[styles.typeBarFill, { width: `${pct}%` as any, backgroundColor: color }]} />
                  </View>
                  <View style={[styles.typeDot, { backgroundColor: color }]} />
                  <Text style={styles.typeName}>{type}</Text>
                </View>
              );
            })
          )}
        </View>

        {/* البلاغات الأسبوعية */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📈 البلاغات خلال الأسبوع</Text>
          <View style={styles.weekChart}>
            {weeklyStats.map((w, i) => (
              <View key={i} style={styles.weekBar}>
                <Text style={styles.weekCount}>{w.count}</Text>
                <View style={styles.weekBarBg}>
                  <View style={[styles.weekBarFill, {
                    height: `${(w.count / maxWeekly) * 100}%` as any,
                    backgroundColor: w.count === Math.max(...weeklyStats.map(x => x.count)) ? '#1a3a6e' : '#93b4e8'
                  }]} />
                </View>
                <Text style={styles.weekDay}>{w.day.substring(0, 3)}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* إحصائيات المستخدمين */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>👥 إحصائيات المستخدمين</Text>
          <View style={styles.userStatsRow}>
            <View style={[styles.userStatCard, { backgroundColor: '#eef2ff' }]}>
              <Text style={styles.userStatNum}>{userStats.total}</Text>
              <Text style={styles.userStatLabel}>👤 الكل</Text>
            </View>
            <View style={[styles.userStatCard, { backgroundColor: '#e9f7ef' }]}>
              <Text style={styles.userStatNum}>{userStats.citizens}</Text>
              <Text style={styles.userStatLabel}>🏠 مواطنين</Text>
            </View>
            <View style={[styles.userStatCard, { backgroundColor: '#ebf5fb' }]}>
              <Text style={styles.userStatNum}>{userStats.officers}</Text>
              <Text style={styles.userStatLabel}>👮 ضباط</Text>
            </View>
            <View style={[styles.userStatCard, { backgroundColor: '#f4ebf7' }]}>
              <Text style={styles.userStatNum}>{userStats.admins}</Text>
              <Text style={styles.userStatLabel}>👑 مشرفين</Text>
            </View>
          </View>
        </View>

        {/* أكثر المناطق نشاطاً */}
        {locationStats.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📍 أكثر المناطق نشاطاً</Text>
            {locationStats.map(([location, count]: any, i) => (
              <View key={i} style={styles.locationRow}>
                <Text style={styles.locationCount}>{count} بلاغ</Text>
                <View style={styles.locationBarBg}>
                  <View style={[styles.locationBarFill, {
                    width: `${(count / (locationStats[0][1] as number)) * 100}%` as any
                  }]} />
                </View>
                <Text style={styles.locationMedal}>{['🥇', '🥈', '🥉'][i]}</Text>
                <Text style={styles.locationName}>{location}</Text>
              </View>
            ))}
          </View>
        )}

        {/* آخر النشاطات */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🕐 آخر النشاطات</Text>
          {recentReports.map((r, i) => (
            <View key={i} style={styles.activityRow}>
              <Text style={styles.activityTime}>
                {new Date(r.updated_at).toLocaleDateString('ar-EG')}
              </Text>
              <View style={styles.activityDot} />
              <Text style={styles.activityText}>
                {r.status === 'مغلق' || r.status === 'تم الحل' ? '✅ تم حل بلاغ' :
                  r.status === 'قيد المعالجة' ? '🔄 جاري معالجة بلاغ' :
                    '📋 بلاغ جديد'} — {r.type}
              </Text>
            </View>
          ))}
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4f8' },
  scroll: { paddingBottom: 40 },
  header: {
    backgroundColor: '#1a3a6e', padding: 20, paddingTop: 50,
    flexDirection: 'row-reverse', alignItems: 'center', gap: 12,
  },
  backBtn: { color: 'white', fontSize: 15 },
  headerCenter: { flex: 1, alignItems: 'flex-end' },
  headerTitle: { color: 'white', fontSize: 17, fontWeight: 'bold' },
  headerDesc: { color: '#Dce8ff', fontSize: 12, marginTop: 2 },

  filterRow: { maxHeight: 50, marginVertical: 8 },
  filterBtn: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    backgroundColor: 'white', borderWidth: 1.5, borderColor: '#ddd',
  },
  filterBtnActive: { backgroundColor: '#1a3a6e', borderColor: '#1a3a6e' },
  filterText: { fontSize: 12, color: '#555' },
  filterTextActive: { color: 'white', fontWeight: 'bold' },

  topCards: { flexDirection: 'row-reverse', flexWrap: 'wrap', paddingHorizontal: 8, gap: 8, marginBottom: 8 },
  topCard: {
    width: '47%', backgroundColor: 'white', borderRadius: 14, padding: 16,
    alignItems: 'center', borderTopWidth: 4,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, elevation: 3,
  },
  topCardIcon: { fontSize: 24, marginBottom: 6 },
  topCardNum: { fontSize: 28, fontWeight: 'bold', color: '#2c3e50' },
  topCardLabel: { fontSize: 11, color: '#888', textAlign: 'center', marginTop: 4 },

  section: {
    backgroundColor: 'white', margin: 12, marginBottom: 0,
    borderRadius: 14, padding: 16,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  sectionTitle: { fontSize: 15, fontWeight: 'bold', color: '#1a3a6e', textAlign: 'right', marginBottom: 14 },
  emptyText: { textAlign: 'center', color: '#aaa', fontSize: 13 },

  // نسبة الحل
  solveRateCard: { flexDirection: 'row-reverse', alignItems: 'center', gap: 16 },
  solveRateCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: '#eef2ff', alignItems: 'center', justifyContent: 'center',
    borderWidth: 4, borderColor: '#1a3a6e',
  },
  solveRateNum: { fontSize: 18, fontWeight: 'bold', color: '#1a3a6e' },
  solveRateLabel: { fontSize: 9, color: '#888' },
  solveRateBar: { flex: 1 },
  solveBarBg: { height: 10, backgroundColor: '#eee', borderRadius: 5, overflow: 'hidden', marginBottom: 6 },
  solveBarFill: { height: 10, backgroundColor: '#27ae60', borderRadius: 5 },
  solveBarText: { fontSize: 12, color: '#555', textAlign: 'right' },

  // توزيع النوع
  typeRow: { flexDirection: 'row-reverse', alignItems: 'center', marginBottom: 10, gap: 8 },
  typeDot: { width: 12, height: 12, borderRadius: 6 },
  typeName: { fontSize: 13, color: '#333', width: 90, textAlign: 'right' },
  typeBarBg: { flex: 1, height: 8, backgroundColor: '#eee', borderRadius: 4, overflow: 'hidden' },
  typeBarFill: { height: 8, borderRadius: 4 },
  typePct: { fontSize: 11, color: '#888', width: 35, textAlign: 'left' },

  // الأسبوع
  weekChart: { flexDirection: 'row-reverse', justifyContent: 'space-between', height: 120, alignItems: 'flex-end' },
  weekBar: { flex: 1, alignItems: 'center', gap: 4 },
  weekCount: { fontSize: 10, color: '#888' },
  weekBarBg: { width: 28, height: 80, backgroundColor: '#eee', borderRadius: 6, overflow: 'hidden', justifyContent: 'flex-end' },
  weekBarFill: { width: '100%', borderRadius: 6 },
  weekDay: { fontSize: 9, color: '#888' },

  // المستخدمين
  userStatsRow: { flexDirection: 'row-reverse', gap: 8 },
  userStatCard: { flex: 1, borderRadius: 10, padding: 12, alignItems: 'center' },
  userStatNum: { fontSize: 20, fontWeight: 'bold', color: '#2c3e50' },
  userStatLabel: { fontSize: 10, color: '#555', marginTop: 4, textAlign: 'center' },

  // المناطق
  locationRow: { flexDirection: 'row-reverse', alignItems: 'center', marginBottom: 10, gap: 8 },
  locationMedal: { fontSize: 18 },
  locationName: { fontSize: 13, color: '#333', width: 80, textAlign: 'right' },
  locationBarBg: { flex: 1, height: 8, backgroundColor: '#eee', borderRadius: 4, overflow: 'hidden' },
  locationBarFill: { height: 8, backgroundColor: '#1a3a6e', borderRadius: 4 },
  locationCount: { fontSize: 11, color: '#888', width: 45, textAlign: 'left' },

  // النشاطات
  activityRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10, marginBottom: 12 },
  activityDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#1a3a6e' },
  activityText: { flex: 1, fontSize: 13, color: '#333', textAlign: 'right' },
  activityTime: { fontSize: 10, color: '#aaa', width: 70, textAlign: 'left' },
});