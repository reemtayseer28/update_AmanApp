import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, TextInput, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../../constants/api';


const typeConfig: any = {
  'مواطن': { color: '#27ae60', bg: '#e9f7ef' },
  'ضابط': { color: '#2980b9', bg: '#ebf5fb' },
  'مشرف': { color: '#8e44ad', bg: '#f4ebf7' },
};

export default function ManageUsersScreen() {
  const router = useRouter();
  const [users, setUsers] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [token, setToken] = useState('');
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [showTypeModal, setShowTypeModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [createData, setCreateData] = useState({ name: '', username: '', email: '', password: '', type: 'مواطن' });

  useEffect(() => {
    loadToken();
  }, []);

  useEffect(() => {
    if (search) {
      setFiltered(users.filter(u =>
        u.name.includes(search) ||
        u.username.includes(search) ||
        u.email?.includes(search)
      ));
    } else {
      setFiltered(users);
    }
  }, [search, users]);

  const loadToken = async () => {
    const t = await AsyncStorage.getItem('userToken');
    if (t) {
      setToken(t);
      fetchUsers(t);
    }
  };

  const fetchUsers = async (t: string) => {
    try {
      const response = await fetch(`${API_URL}/admin/users`, {

        headers: { 'Authorization': `Bearer ${t}` }
      });
      const data = await response.json();
      if (response.ok) {
        setUsers(data.users);
        setFiltered(data.users);
      }
    } catch (e) {
      Alert.alert('خطأ', 'فشل الاتصال بالخادم');
    }
  };

  const handleCreateUser = async () => {
    if (!createData.name || !createData.username || !createData.password) {
      Alert.alert('تنبيه', 'يرجى إكمال الحقول الأساسية');
      return;
    }
    setUpdating(true);
    try {
      const response = await fetch(`${API_URL}/admin/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(createData),
      });

      const data = await response.json();
      if (response.ok) {
        Alert.alert('✅', 'تم إنشاء المستخدم بنجاح');
        setShowCreateModal(false);
        setCreateData({ name: '', username: '', email: '', password: '', type: 'مواطن' });
        fetchUsers(token);
      } else {
        Alert.alert('خطأ', data.message || 'فشل إنشاء المستخدم');
      }
    } catch (e) {
      Alert.alert('خطأ', 'فشل الاتصال');
    } finally {
      setUpdating(false);
    }
  };

  const handleUpdateType = async (newType: string) => {
    if (!selectedUser) return;
    setUpdating(true);
    try {
      const response = await fetch(`${API_URL}/admin/users/${selectedUser.id}`, {

        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ type: newType }),
      });

      if (response.ok) {
        Alert.alert('✅', 'تم تحديث نوع المستخدم');
        setShowTypeModal(false);
        fetchUsers(token);
      } else {
        Alert.alert('خطأ', 'فشل التحديث');
      }
    } catch (e) {
      Alert.alert('خطأ', 'فشل الاتصال');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = (user: any) => {
    Alert.alert(
      'تأكيد الحذف',
      `هل أنت متأكد من حذف ${user.name}؟`,
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'حذف', style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(`${API_URL}/admin/users/${user.id}`, {

                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` },
              });
              if (response.ok) {
                Alert.alert('✅', 'تم حذف المستخدم');
                fetchUsers(token);
              }
            } catch (e) {
              Alert.alert('خطأ', 'فشل الحذف');
            }
          }
        }
      ]
    );
  };

  const stats = {
    total: users.length,
    citizens: users.filter(u => u.type === 'مواطن').length,
    officers: users.filter(u => u.type === 'ضابط').length,
    admins: users.filter(u => u.type === 'مشرف').length,
  };

  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.replace('/admin-dashboard' as any)}>
          <Text style={styles.backBtn}>→ رجوع</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>إدارة المستخدمين</Text>
        <TouchableOpacity onPress={() => setShowCreateModal(true)} style={styles.addBtn}>
          <Text style={styles.addBtnText}>+ إضافة</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>

        {/* إحصائيات */}
        <View style={styles.statsRow}>
          <View style={[styles.statBox, { borderTopColor: '#1a3a6e' }]}>
            <Text style={styles.statNum}>{stats.total}</Text>
            <Text style={styles.statLbl}>الكل</Text>
          </View>
          <View style={[styles.statBox, { borderTopColor: '#27ae60' }]}>
            <Text style={styles.statNum}>{stats.citizens}</Text>
            <Text style={styles.statLbl}>مواطنين</Text>
          </View>
          <View style={[styles.statBox, { borderTopColor: '#2980b9' }]}>
            <Text style={styles.statNum}>{stats.officers}</Text>
            <Text style={styles.statLbl}>ضباط</Text>
          </View>
          <View style={[styles.statBox, { borderTopColor: '#8e44ad' }]}>
            <Text style={styles.statNum}>{stats.admins}</Text>
            <Text style={styles.statLbl}>مشرفين</Text>
          </View>
        </View>

        {/* بحث */}
        <TextInput
          style={styles.searchInput}
          placeholder="🔍 ابحث بالاسم أو اسم المستخدم..."
          value={search}
          onChangeText={setSearch}
          textAlign="right"
        />

        {/* قائمة المستخدمين */}
        {filtered.length === 0 && (
          <Text style={styles.emptyText}>لا يوجد مستخدمين</Text>
        )}

        {filtered.map(user => {
          const tc = typeConfig[user.type] || { color: '#888', bg: '#f0f0f0' };
          return (
            <View key={user.id} style={styles.card}>
              <View style={styles.cardTop}>
                <View style={[styles.typeBadge, { backgroundColor: tc.bg }]}>
                  <Text style={[styles.typeText, { color: tc.color }]}>{user.type}</Text>
                </View>
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>{user.name}</Text>
                  <Text style={styles.userUsername}>@{user.username}</Text>
                </View>
                <View style={styles.avatarCircle}>
                  <Text style={styles.avatarText}>
                    {user.type === 'مشرف' ? '👑' : user.type === 'ضابط' ? '👮' : '👤'}
                  </Text>
                </View>
              </View>

              {user.email && <Text style={styles.cardInfo}>📧 {user.email}</Text>}
              {user.phone && <Text style={styles.cardInfo}>📱 {user.phone}</Text>}
              <Text style={styles.cardInfo}>📅 {new Date(user.created_at).toLocaleDateString('ar-EG')}</Text>

              {/* أزرار */}
              <View style={styles.cardBtns}>
                <TouchableOpacity
                  style={[styles.cardBtn, { backgroundColor: '#2980b9' }]}
                  onPress={() => { setSelectedUser(user); setShowTypeModal(true); }}
                >
                  <Text style={styles.cardBtnText}>✏️ تغيير النوع</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.cardBtn, { backgroundColor: '#e74c3c' }]}
                  onPress={() => handleDelete(user)}
                >
                  <Text style={styles.cardBtnText}>🗑️ حذف</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Modal إضافة مستخدم جديد */}
      <Modal visible={showCreateModal} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { maxHeight: '80%' }]}>
            <Text style={styles.modalTitle}>إضافة مستخدم جديد</Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>الاسم الكامل</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="مثال: محمد أحمد"
                value={createData.name}
                onChangeText={(t) => setCreateData({ ...createData, name: t })}
                textAlign="right"
              />

              <Text style={styles.inputLabel}>اسم المستخدم</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="u123"
                value={createData.username}
                onChangeText={(t) => setCreateData({ ...createData, username: t })}
                autoCapitalize="none"
                textAlign="right"
              />

              <Text style={styles.inputLabel}>البريد الإلكتروني (اختياري)</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="name@example.com"
                value={createData.email}
                onChangeText={(t) => setCreateData({ ...createData, email: t })}
                autoCapitalize="none"
                keyboardType="email-address"
                textAlign="right"
              />

              <Text style={styles.inputLabel}>كلمة المرور</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="••••••••"
                value={createData.password}
                onChangeText={(t) => setCreateData({ ...createData, password: t })}
                secureTextEntry
                textAlign="right"
              />

              <Text style={styles.inputLabel}>نوع الحساب</Text>
              <View style={styles.typeSelector}>
                {['مواطن', 'ضابط', 'مشرف'].map(t => (
                  <TouchableOpacity
                    key={t}
                    style={[
                      styles.typeOptionSmall,
                      createData.type === t && { backgroundColor: typeConfig[t].bg, borderColor: typeConfig[t].color, borderWidth: 1.5 }
                    ]}
                    onPress={() => setCreateData({ ...createData, type: t })}
                  >
                    <Text style={[styles.typeOptionTextSmall, { color: createData.type === t ? typeConfig[t].color : '#666' }]}>{t}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity
                style={[styles.saveBtn, updating && { opacity: 0.7 }]}
                onPress={handleCreateUser}
                disabled={updating}
              >
                <Text style={styles.saveBtnText}>{updating ? 'جاري الإنشاء...' : '✅ إنشاء الحساب'}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setShowCreateModal(false)}
                disabled={updating}
              >
                <Text style={styles.cancelBtnText}>إلغاء</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal تغيير النوع */}
      <Modal visible={showTypeModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>تغيير نوع المستخدم</Text>
            <Text style={styles.modalSubtitle}>{selectedUser?.name}</Text>

            {['مواطن', 'ضابط', 'مشرف'].map(type => {
              const tc = typeConfig[type];
              return (
                <TouchableOpacity
                  key={type}
                  style={[styles.typeOption, { backgroundColor: tc.bg, borderColor: tc.color },
                  selectedUser?.type === type && { borderWidth: 2.5 }
                  ]}
                  onPress={() => handleUpdateType(type)}
                  disabled={updating}
                >
                  <Text style={[styles.typeOptionText, { color: tc.color }]}>
                    {selectedUser?.type === type ? '✔ ' : ''}{type}
                  </Text>
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity
              style={[styles.closeBtn, { backgroundColor: '#aaa' }]}
              onPress={() => setShowTypeModal(false)}
            >
              <Text style={styles.closeBtnText}>إلغاء</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4f8' },
  header: {
    backgroundColor: '#1a3a6e', padding: 20, paddingTop: 50,
    flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between',
  },
  backBtn: { color: 'white', fontSize: 16 },
  headerTitle: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  addBtn: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  addBtnText: { color: 'white', fontWeight: 'bold', fontSize: 14 },
  content: { padding: 12 },
  statsRow: { flexDirection: 'row-reverse', gap: 8, marginBottom: 12 },
  statBox: {
    flex: 1, backgroundColor: 'white', borderRadius: 10, padding: 10,
    alignItems: 'center', borderTopWidth: 3,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  statNum: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50' },
  statLbl: { fontSize: 10, color: '#888', textAlign: 'center', marginTop: 2 },
  searchInput: {
    backgroundColor: 'white', borderWidth: 1.5, borderColor: '#ddd',
    borderRadius: 10, padding: 10, fontSize: 13, marginBottom: 10,
  },
  emptyText: { textAlign: 'center', color: '#888', marginTop: 40, fontSize: 15 },
  card: {
    backgroundColor: 'white', borderRadius: 14, padding: 14,
    marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  cardTop: { flexDirection: 'row-reverse', alignItems: 'center', marginBottom: 10, gap: 10 },
  avatarCircle: {
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: '#eef2ff', alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: 24 },
  userInfo: { flex: 1, alignItems: 'flex-end' },
  userName: { fontSize: 15, fontWeight: 'bold', color: '#2c3e50' },
  userUsername: { fontSize: 12, color: '#888', marginTop: 2 },
  typeBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  typeText: { fontSize: 12, fontWeight: 'bold' },
  cardInfo: { fontSize: 12, color: '#666', textAlign: 'right', marginBottom: 4 },
  cardBtns: { flexDirection: 'row', gap: 8, marginTop: 10 },
  cardBtn: { flex: 1, borderRadius: 8, padding: 8, alignItems: 'center' },
  cardBtnText: { color: 'white', fontWeight: 'bold', fontSize: 12 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: 'white', borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: 20, maxHeight: '60%',
  },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#1a3a6e', textAlign: 'center', marginBottom: 6 },
  modalSubtitle: { fontSize: 13, color: '#666', textAlign: 'center', marginBottom: 16 },
  typeOption: {
    borderRadius: 10, padding: 14, marginBottom: 10,
    borderWidth: 1.5, alignItems: 'center',
  },
  typeOptionText: { fontWeight: 'bold', fontSize: 15 },
  closeBtn: { borderRadius: 10, padding: 12, alignItems: 'center', marginTop: 4 },
  closeBtnText: { color: 'white', fontWeight: 'bold', fontSize: 15 },
  inputLabel: { textAlign: 'right', fontSize: 13, fontWeight: 'bold', color: '#1a3a6e', marginBottom: 6, marginTop: 10 },
  modalInput: {
    backgroundColor: '#f8f9fa', borderWidth: 1, borderColor: '#ddd',
    borderRadius: 8, padding: 12, fontSize: 14, textAlign: 'right',
  },
  typeSelector: { flexDirection: 'row-reverse', gap: 8, marginTop: 8, marginBottom: 20 },
  typeOptionSmall: {
    flex: 1, paddingVertical: 10, borderRadius: 8,
    backgroundColor: '#f0f0f0', alignItems: 'center', borderWidth: 1, borderColor: 'transparent',
  },
  typeOptionTextSmall: { fontSize: 13, fontWeight: 'bold' },
  saveBtn: { backgroundColor: '#1a3a6e', borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 10 },
  saveBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  cancelBtn: { padding: 14, alignItems: 'center' },
  cancelBtnText: { color: '#888', fontSize: 14 },
});