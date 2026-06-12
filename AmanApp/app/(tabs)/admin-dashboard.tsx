import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../../constants/api';

import { useRouter } from 'expo-router';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Platform, SafeAreaView, StatusBar, Dimensions, Modal } from 'react-native';
import { useEffect, useState } from 'react';

const { width } = Dimensions.get('window');

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState({ total: 0, pending: 0, done: 0 });
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('currentUser').then(data => {
      if (data) setUser(JSON.parse(data));
    });
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await fetch(`${API_URL}/reports/all`, {

        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) {
        const reports = data.reports;
        setStats({
          total: reports.length,
          pending: reports.filter((r: any) => r.status === 'قيد المراجعة' || r.status === 'قيد المعالجة').length,
          done: reports.filter((r: any) => r.status === 'مغلق').length,
        });
      }
    } catch (e) { }
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('currentUser');
    await AsyncStorage.removeItem('userToken');
    router.replace('/');
  };

  const adminServices = [
    { id: 1, icon: '📋', title: 'عرض البلاغات', color: '#1a3a6e', bgLight: '#e8edf6', route: '/track' },
    { id: 4, icon: '👥', title: 'إدارة المستخدمين', color: '#e74c3c', bgLight: '#fdedec', route: '/manage-users' },
    { id: 5, icon: '🔍', title: 'إدارة المفقودات', color: '#27ae60', bgLight: '#e9f7ef', route: '/admin-categories' },
    { id: 6, icon: '📊', title: 'الإحصائيات', color: '#e67e22', bgLight: '#fdf2e9', route: '/statistics' },
    { id: 7, icon: '📢', title: 'المحتوى التوعوي', color: '#16a085', bgLight: '#e8f8f5', route: '/awareness' },
    { id: 8, icon: '❓', title: 'إدارة الأسئلة', color: '#f39c12', bgLight: '#fef5e7', route: '/admin-faqs' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a3a6e" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <Text style={styles.headerTitle}>لوحة تحكم المشرف</Text>
            <View style={styles.headerLeft}>
              <View style={styles.userBadge}>
                <Text style={styles.userBadgeText}>مشرف</Text>
              </View>
              <TouchableOpacity
                onPress={() => router.push('/notifications' as any)}
                style={styles.notifBtn}
              >
                <Text style={{ fontSize: 18 }}>🔔</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* بروفايل */}
          <TouchableOpacity onPress={() => setShowProfile(true)} style={styles.profileBtn}>
            <Text style={styles.profileBtnArrow}>▾</Text>
            <View style={styles.profileAvatar}>
              <Text style={styles.profileAvatarText}>{user?.name?.charAt(0)}</Text>
            </View>
          </TouchableOpacity>
          <Text style={styles.welcomeText}>أهلاً بك، {user ? user.name : '...'} 👋</Text>
        </View>

        {/* إحصائيات */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { borderTopColor: '#1a3a6e' }]}>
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
        </View>

        {/* الخدمات */}
        <View style={styles.body}>
          <View style={styles.sectionTitleContainer}>
            <Text style={styles.sectionTitle}>أدوات الإدارة</Text>
            <View style={styles.sectionTitleUnderline} />
          </View>
          <View style={styles.grid}>
            {adminServices.map(service => (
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

      {/* Modal البروفايل */}
      <Modal visible={showProfile} animationType="slide" transparent>
        <TouchableOpacity style={styles.modalOverlay} onPress={() => setShowProfile(false)} activeOpacity={1}>
          <View style={styles.profileCard}>
            <View style={styles.profileHeader}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarText}>{user?.name?.charAt(0)}</Text>
              </View>
              <View style={styles.profileHeaderInfo}>
                <Text style={styles.profileName}>{user?.name}</Text>
                <View style={styles.profileBadge}>
                  <Text style={styles.profileBadgeText}>مشرف</Text>
                </View>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Text style={styles.infoValue}>{user?.name}</Text>
              <Text style={styles.infoLabel}>👤 الاسم الكامل</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoValue}>{user?.email}</Text>
              <Text style={styles.infoLabel}>📧 البريد الإلكتروني</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoValue}>{user?.phone || 'غير محدد'}</Text>
              <Text style={styles.infoLabel}>📱 الهاتف</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoValue}>{user?.address || 'غير محدد'}</Text>
              <Text style={styles.infoLabel}>📍 العنوان</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoValue}>مشرف</Text>
              <Text style={styles.infoLabel}>🛡️ الصلاحية</Text>
            </View>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.editBtn}
              onPress={() => { setShowProfile(false); router.push('/profile' as any); }}
            >
              <Text style={styles.editBtnText}>✏️ تعديل المعلومات</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.logoutModalBtn} onPress={handleLogout}>
              <Text style={styles.logoutModalText}>🚪 تسجيل الخروج</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F9FC' },
  scrollContent: { paddingBottom: 40 },
  header: {
    backgroundColor: '#1a3a6e',
    paddingHorizontal: 25,
    paddingTop: Platform.OS === 'android' ? 50 : 20,
    paddingBottom: 40,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#1a3a6e',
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
  profileBtn: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, marginBottom: 8 },
  profileAvatar: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)',
  },
  profileAvatarText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  profileBtnArrow: { color: 'rgba(255,255,255,0.7)', fontSize: 14 },
  welcomeText: { color: 'white', fontSize: 20, fontWeight: 'bold', textAlign: 'right', marginTop: 4 },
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
  sectionTitleUnderline: { width: 40, height: 4, backgroundColor: '#1a3a6e', borderRadius: 2 },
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
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  profileCard: {
    backgroundColor: 'white', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, paddingBottom: 36,
  },
  profileHeader: { flexDirection: 'row-reverse', alignItems: 'center', gap: 14, marginBottom: 16 },
  avatarCircle: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: '#1a3a6e', alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  profileHeaderInfo: { flex: 1, alignItems: 'flex-end' },
  profileName: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50', marginBottom: 6 },
  profileBadge: { backgroundColor: '#e8edf6', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 },
  profileBadgeText: { color: '#1a3a6e', fontWeight: 'bold', fontSize: 12 },
  divider: { height: 1, backgroundColor: '#f0f0f0', marginVertical: 14 },
  infoRow: {
    flexDirection: 'row-reverse', justifyContent: 'space-between',
    alignItems: 'center', paddingVertical: 8,
  },
  infoLabel: { fontSize: 13, color: '#888' },
  infoValue: { fontSize: 13, color: '#333', fontWeight: '500', textAlign: 'right', flex: 1, marginRight: 10 },
  editBtn: {
    backgroundColor: '#1a3a6e', borderRadius: 12,
    padding: 14, alignItems: 'center', marginBottom: 10,
  },
  editBtnText: { color: 'white', fontWeight: 'bold', fontSize: 15 },
  logoutModalBtn: {
    backgroundColor: '#fdedec', borderRadius: 12,
    padding: 14, alignItems: 'center',
  },
  logoutModalText: { color: '#e74c3c', fontWeight: 'bold', fontSize: 15 },
});