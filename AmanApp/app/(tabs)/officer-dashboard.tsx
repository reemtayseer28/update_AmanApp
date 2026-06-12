import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../../constants/api';
import { useRouter } from 'expo-router';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Platform, SafeAreaView, StatusBar } from 'react-native';
import { useEffect, useState } from 'react';

export default function OfficerDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState({ total: 0, pending: 0, done: 0, urgent: 0 });

  useEffect(() => {
    AsyncStorage.getItem('currentUser').then(data => {
      if (data) setUser(JSON.parse(data));
    });
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await fetch(`${API_URL}/officer/reports`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) {
        const reports = data.reports;
        setStats({
          total: reports.length,
          pending: reports.filter((r: any) => r.status === 'قيد المراجعة' || r.status === 'قيد المعالجة' || r.status === 'تم التحويل').length,
          done: reports.filter((r: any) => r.status === 'مغلق' || r.status === 'تم الحل').length,
          urgent: reports.filter((r: any) => r.priority === 'مرتفعة').length,
        });
      }
    } catch (e) { }
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('currentUser');
    await AsyncStorage.removeItem('userToken');
    router.replace('/');
  };

  const officerServices = [
    { id: 1, icon: '📋', title: 'البلاغات الواردة', color: '#1a5276', bgLight: '#e8edf6', route: '/officer-reports' },
    { id: 2, icon: '🔄', title: 'تحديث حالة البلاغ', color: '#2980b9', bgLight: '#ebf5fb', route: '/officer-reports' },
    { id: 3, icon: '💬', title: 'الرد على بلاغ', color: '#8e44ad', bgLight: '#f4ebf7', route: '/officer-reports' },
    { id: 4, icon: '🚨', title: 'البلاغات العاجلة', color: '#e74c3c', bgLight: '#fdedec', route: '/officer-reports?filter=urgent' },
    { id: 5, icon: '👤', title: 'بروفايلي', color: '#7f8c8d', bgLight: '#eaeded', route: '/profile' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a5276" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <Text style={styles.headerTitle}>لوحة تحكم الضابط</Text>
            <View style={styles.headerLeft}>
              <View style={styles.userBadge}>
                <Text style={styles.userBadgeText}>ضابط</Text>
              </View>
              <TouchableOpacity
                onPress={() => router.push('/notifications' as any)}
                style={styles.notifBtn}
              >
                <Text style={{ fontSize: 18 }}>🔔</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.headerSubtitle}>
            أهلاً بك، {user ? user.name : '...'} 👮
          </Text>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutBtnText}>تسجيل الخروج</Text>
            <Text>🚪</Text>
          </TouchableOpacity>
        </View>

        {/* إحصائيات */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { borderTopColor: '#1a5276' }]}>
            <Text style={styles.statNumber}>{stats.total}</Text>
            <Text style={styles.statLabel}>إجمالي البلاغات</Text>
          </View>
          <View style={[styles.statCard, { borderTopColor: '#e67e22' }]}>
            <Text style={styles.statNumber}>{stats.pending}</Text>
            <Text style={styles.statLabel}>قيد المعالجة</Text>
          </View>
          <View style={[styles.statCard, { borderTopColor: '#27ae60' }]}>
            <Text style={styles.statNumber}>{stats.done}</Text>
            <Text style={styles.statLabel}>مكتملة</Text>
          </View>
          <View style={[styles.statCard, { borderTopColor: '#e74c3c' }]}>
            <Text style={styles.statNumber}>{stats.urgent}</Text>
            <Text style={styles.statLabel}>عاجلة</Text>
          </View>
        </View>

        {/* الخدمات */}
        <View style={styles.body}>
          <View style={styles.sectionTitleContainer}>
            <Text style={styles.sectionTitle}>أدوات الضابط</Text>
            <View style={styles.sectionTitleUnderline} />
          </View>
          <View style={styles.grid}>
            {officerServices.map(service => (
              <TouchableOpacity
                key={service.id}
                style={styles.card}
                activeOpacity={0.7}
                onPress={() => router.push(service.route as any)}
              >
                <View style={[styles.iconContainer, { backgroundColor: service.bgLight }]}>
                  <Text style={styles.cardIcon}>{service.icon}</Text>
                </View>
                <Text style={styles.cardTitle} numberOfLines={2}>{service.title}</Text>
                <View style={[styles.cardHighlight, { backgroundColor: service.color }]} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F9FC' },
  scrollContent: { paddingBottom: 40 },
  header: {
    backgroundColor: '#1a5276',
    paddingHorizontal: 25,
    paddingTop: Platform.OS === 'android' ? 50 : 20,
    paddingBottom: 40,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#1a5276',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  headerTop: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerTitle: { color: '#ffffff', fontSize: 18, fontWeight: '800' },
  headerLeft: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  userBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8,
  },
  userBadgeText: { color: '#ffffff', fontSize: 11, fontWeight: 'bold' },
  notifBtn: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, padding: 8 },
  headerSubtitle: { color: '#d6eaf8', fontSize: 15, fontWeight: '500', marginBottom: 20, textAlign: 'right' },
  logoutBtn: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 6,
    alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
  },
  logoutBtnText: { color: '#ffffff', fontSize: 13, fontWeight: '600' },
  statsContainer: {
    flexDirection: 'row-reverse', justifyContent: 'space-between',
    paddingHorizontal: 16, marginTop: -20, marginBottom: 10, gap: 8,
  },
  statCard: {
    flex: 1, backgroundColor: 'white', borderRadius: 12,
    padding: 12, alignItems: 'center', borderTopWidth: 3,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, elevation: 3,
  },
  statNumber: { fontSize: 22, fontWeight: 'bold', color: '#2c3e50' },
  statLabel: { fontSize: 10, color: '#888', textAlign: 'center', marginTop: 4 },
  body: { paddingHorizontal: 16, paddingTop: 20 },
  sectionTitleContainer: { marginBottom: 16, alignItems: 'flex-end', paddingRight: 10 },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: '#2C3E50', marginBottom: 6 },
  sectionTitleUnderline: { width: 40, height: 4, backgroundColor: '#1a5276', borderRadius: 2 },
  grid: { flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: {
    backgroundColor: '#ffffff', borderRadius: 20, padding: 20,
    marginBottom: 16, alignItems: 'center', width: '48%',
    shadowColor: '#000000', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05, shadowRadius: 10, elevation: 4, overflow: 'hidden',
  },
  iconContainer: {
    width: 65, height: 65, borderRadius: 33,
    justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  cardIcon: { fontSize: 30 },
  cardTitle: { fontSize: 13, fontWeight: '700', color: '#34495e', textAlign: 'center', lineHeight: 20 },
  cardHighlight: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 4 },
});