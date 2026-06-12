import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, TextInput, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../../constants/api';


export default function AdminFaqsScreen() {
  const router = useRouter();
  const [faqs, setFaqs] = useState<any[]>([]);
  const [token, setToken] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [order, setOrder] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const t = await AsyncStorage.getItem('userToken');
    if (t) { setToken(t); fetchFaqs(t); }
  };

  const fetchFaqs = async (t: string) => {
    try {
      const response = await fetch(`${API_URL}/admin/faqs`, {

        headers: { 'Authorization': `Bearer ${t}` }
      });
      const data = await response.json();
      if (response.ok) setFaqs(data.faqs);
    } catch (e) {
      Alert.alert('خطأ', 'فشل الاتصال');
    }
  };

  const openAdd = () => {
    setEditItem(null);
    setQuestion(''); setAnswer(''); setOrder(''); setIsActive(true);
    setShowModal(true);
  };

  const openEdit = (item: any) => {
    setEditItem(item);
    setQuestion(item.question); setAnswer(item.answer);
    setOrder(String(item.order || '')); setIsActive(item.is_active);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!question || !answer) { Alert.alert('خطأ', 'يرجى تعبئة السؤال والجواب'); return; }
    try {
      const url = editItem
        ? `${API_URL}/admin/faqs/${editItem.id}`
        : `${API_URL}/admin/faqs`;


      const response = await fetch(url, {
        method: editItem ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ question, answer, order: order ? parseInt(order) : 0, is_active: isActive }),
      });

      if (response.ok) {
        Alert.alert('✅', editItem ? 'تم التعديل' : 'تم الإضافة');
        setShowModal(false);
        fetchFaqs(token);
      }
    } catch (e) {
      Alert.alert('خطأ', 'فشل الحفظ');
    }
  };

  const handleDelete = (id: number) => {
    Alert.alert('تأكيد', 'هل أنت متأكد من الحذف؟', [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'حذف', style: 'destructive', onPress: async () => {
          await fetch(`${API_URL}/admin/faqs/${id}`, {

            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
          });
          fetchFaqs(token);
        }
      }
    ]);
  };

  const handleToggleActive = async (item: any) => {
    await fetch(`${API_URL}/admin/faqs/${item.id}`, {

      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ ...item, is_active: !item.is_active }),
    });
    fetchFaqs(token);
  };

  const filtered = faqs.filter(f =>
    f.question.includes(search) || f.answer.includes(search)
  );

  const stats = {
    total: faqs.length,
    active: faqs.filter(f => f.is_active).length,
    inactive: faqs.filter(f => !f.is_active).length,
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.replace('/admin-dashboard' as any)}>
            <Text style={styles.backBtn}>→ رجوع</Text>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>❓ إدارة الأسئلة الشائعة</Text>
            <Text style={styles.headerDesc}>إضافة وتعديل وحذف الأسئلة</Text>
          </View>
        </View>

        {/* إحصائيات */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { borderTopColor: '#1a3a6e' }]}>
            <Text style={styles.statNum}>{stats.total}</Text>
            <Text style={styles.statLbl}>📋 الكل</Text>
          </View>
          <View style={[styles.statCard, { borderTopColor: '#27ae60' }]}>
            <Text style={styles.statNum}>{stats.active}</Text>
            <Text style={styles.statLbl}>🟢 نشط</Text>
          </View>
          <View style={[styles.statCard, { borderTopColor: '#e74c3c' }]}>
            <Text style={styles.statNum}>{stats.inactive}</Text>
            <Text style={styles.statLbl}>🔴 معطل</Text>
          </View>
        </View>

        {/* بحث */}
        <TextInput
          style={styles.searchInput}
          placeholder="🔍 ابحث في الأسئلة..."
          value={search}
          onChangeText={setSearch}
          textAlign="right"
        />

        {/* زر إضافة */}
        <View style={styles.sectionHeader}>
          <TouchableOpacity style={styles.addBtn} onPress={openAdd}>
            <Text style={styles.addBtnText}>+ سؤال جديد</Text>
          </TouchableOpacity>
          <Text style={styles.sectionTitle}>الأسئلة المتوفرة</Text>
        </View>

        {filtered.length === 0 && (
          <Text style={styles.emptyText}>لا توجد أسئلة بعد</Text>
        )}

        {/* كروت الأسئلة */}
        {filtered.map((item, index) => (
          <View key={item.id} style={[styles.card, { opacity: item.is_active ? 1 : 0.6 }]}>
            <View style={styles.cardTop}>
              <View style={styles.orderBadge}>
                <Text style={styles.orderText}>#{item.order || index + 1}</Text>
              </View>
              <Text style={styles.cardQuestion}>{item.question}</Text>
            </View>

            <Text style={styles.cardAnswer} numberOfLines={2}>{item.answer}</Text>

            <Text style={styles.cardStatus}>
              {item.is_active ? '🟢 نشط' : '🔴 معطل'}
            </Text>

            <View style={styles.cardBtns}>
              <TouchableOpacity
                style={[styles.cardBtn, { backgroundColor: item.is_active ? '#e67e22' : '#27ae60' }]}
                onPress={() => handleToggleActive(item)}
              >
                <Text style={styles.cardBtnText}>{item.is_active ? '⏸ تعطيل' : '▶ تفعيل'}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.cardBtn, { backgroundColor: '#2980b9' }]}
                onPress={() => openEdit(item)}
              >
                <Text style={styles.cardBtnText}>✏️ تعديل</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.cardBtn, { backgroundColor: '#e74c3c' }]}
                onPress={() => handleDelete(item.id)}
              >
                <Text style={styles.cardBtnText}>🗑️ حذف</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

      </ScrollView>

      {/* Modal إضافة/تعديل */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView>
              <Text style={styles.modalTitle}>{editItem ? '✏️ تعديل السؤال' : '➕ إضافة سؤال'}</Text>

              <Text style={styles.fieldLabel}>السؤال *</Text>
              <TextInput
                style={styles.input}
                placeholder="أدخل السؤال..."
                value={question}
                onChangeText={setQuestion}
                multiline
                textAlign="right"
              />

              <Text style={styles.fieldLabel}>الجواب *</Text>
              <TextInput
                style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
                placeholder="أدخل الجواب..."
                value={answer}
                onChangeText={setAnswer}
                multiline
                textAlign="right"
              />

              <Text style={styles.fieldLabel}>الترتيب</Text>
              <TextInput
                style={styles.input}
                placeholder="رقم الترتيب (مثال: 1)"
                value={order}
                onChangeText={setOrder}
                keyboardType="numeric"
                textAlign="right"
              />

              <TouchableOpacity
                style={[styles.toggleBtn, isActive && { backgroundColor: '#27ae60', borderColor: '#27ae60' }]}
                onPress={() => setIsActive(!isActive)}
              >
                <Text style={[styles.toggleBtnText, isActive && { color: 'white' }]}>
                  {isActive ? '🟢 نشط' : '🔴 معطل'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveBtnText}>💾 حفظ</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: '#aaa', marginTop: 8 }]}
                onPress={() => setShowModal(false)}
              >
                <Text style={styles.saveBtnText}>إلغاء</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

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
  headerDesc: { color: '#dce8ff', fontSize: 12, marginTop: 2 },
  statsRow: { flexDirection: 'row-reverse', gap: 8, padding: 12, paddingBottom: 0 },
  statCard: {
    flex: 1, backgroundColor: 'white', borderRadius: 10, padding: 10,
    alignItems: 'center', borderTopWidth: 3,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  statNum: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50' },
  statLbl: { fontSize: 9, color: '#888', textAlign: 'center', marginTop: 2 },
  searchInput: {
    backgroundColor: 'white', borderWidth: 1.5, borderColor: '#ddd',
    borderRadius: 10, padding: 10, fontSize: 13, margin: 12, marginBottom: 0,
  },
  sectionHeader: {
    flexDirection: 'row-reverse', justifyContent: 'space-between',
    alignItems: 'center', padding: 12,
  },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#1a3a6e' },
  addBtn: { backgroundColor: '#27ae60', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  addBtnText: { color: 'white', fontWeight: 'bold', fontSize: 13 },
  emptyText: { textAlign: 'center', color: '#aaa', marginTop: 40, fontSize: 14 },
  card: {
    backgroundColor: 'white', marginHorizontal: 12, marginBottom: 12,
    borderRadius: 14, padding: 14, borderTopWidth: 4, borderTopColor: '#1a3a6e',
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  cardTop: { flexDirection: 'row-reverse', alignItems: 'flex-start', gap: 10, marginBottom: 8 },
  orderBadge: {
    backgroundColor: '#1a3a6e', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3,
  },
  orderText: { color: 'white', fontSize: 11, fontWeight: 'bold' },
  cardQuestion: { fontSize: 14, fontWeight: 'bold', color: '#2c3e50', flex: 1, textAlign: 'right' },
  cardAnswer: { fontSize: 13, color: '#666', textAlign: 'right', marginBottom: 8, lineHeight: 20 },
  cardStatus: { fontSize: 11, color: '#aaa', textAlign: 'right', marginBottom: 10 },
  cardBtns: { flexDirection: 'row', gap: 8 },
  cardBtn: { flex: 1, borderRadius: 8, padding: 8, alignItems: 'center' },
  cardBtnText: { color: 'white', fontWeight: 'bold', fontSize: 11 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: 'white', borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: 20, maxHeight: '85%',
  },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#1a3a6e', textAlign: 'center', marginBottom: 16 },
  fieldLabel: { fontSize: 13, fontWeight: 'bold', color: '#333', textAlign: 'right', marginBottom: 6 },
  input: {
    backgroundColor: '#f9f9f9', borderWidth: 1, borderColor: '#ddd',
    borderRadius: 8, padding: 10, marginBottom: 12,
  },
  toggleBtn: {
    borderRadius: 8, padding: 10, alignItems: 'center',
    borderWidth: 1.5, borderColor: '#ddd', backgroundColor: 'white', marginBottom: 14,
  },
  toggleBtnText: { fontSize: 13, fontWeight: 'bold', color: '#555' },
  saveBtn: { backgroundColor: '#1a3a6e', padding: 14, borderRadius: 10, alignItems: 'center' },
  saveBtnText: { color: 'white', fontWeight: 'bold', fontSize: 15 },
});