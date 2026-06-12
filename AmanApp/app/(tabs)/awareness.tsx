import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, TextInput, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../../constants/api';


const typeConfig: any = {
  'article': { label: 'مقال', icon: '📰', color: '#2980b9', bg: '#ebf5fb' },
  'video': { label: 'فيديو', icon: '🎥', color: '#e74c3c', bg: '#fdedec' },
  'tip': { label: 'نصيحة', icon: '💡', color: '#f39c12', bg: '#fef5e7' },
};

export default function AwarenessScreen() {
  const router = useRouter();
  const [items, setItems] = useState<any[]>([]);
  const [token, setToken] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('all');

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState('article');
  const [url, setUrl] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [audience, setAudience] = useState('all');
  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const t = await AsyncStorage.getItem('userToken');
    if (t) {
      setToken(t);
      fetchItems(t);
    }
  };

  const fetchItems = async (t: string) => {
    try {
      const response = await fetch(`${API_URL}/admin/awareness`, {

        headers: { 'Authorization': `Bearer ${t}` }
      });
      const data = await response.json();
      if (response.ok) setItems(data.items);
    } catch (e) {
      Alert.alert('خطأ', 'فشل الاتصال');
    }
  };

  const openAdd = () => {
    setEditItem(null);
    setTitle(''); setContent(''); setType('article'); setUrl(''); setIsActive(true);
    setShowModal(true);
    setAudience('all');

  };

  const openEdit = (item: any) => {
    setEditItem(item);
    setTitle(item.title); setContent(item.content);
    setType(item.type); setUrl(item.url || ''); setIsActive(item.is_active);
    setAudience(item.audience || 'all'); // ← أضيفي هاي السطر
    setShowModal(true);
  };
  const handleSave = async () => {
    if (!title || !content) { Alert.alert('خطأ', 'يرجى تعبئة العنوان والمحتوى'); return; }

    try {
      const url2 = editItem
        ? `${API_URL}/admin/awareness/${editItem.id}`
        : `${API_URL}/admin/awareness`;


      const response = await fetch(url2, {
        method: editItem ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ title, content, type, url, is_active: isActive, audience }),
      });

      if (response.ok) {
        Alert.alert('✅', editItem ? 'تم التعديل' : 'تم الإضافة');
        setShowModal(false);
        fetchItems(token);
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
          await fetch(`${API_URL}/admin/awareness/${id}`, {

            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
          });
          fetchItems(token);
        }
      }
    ]);
  };

  const handleToggleActive = async (item: any) => {
    await fetch(`${API_URL}/admin/awareness/${item.id}`, {

      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ ...item, is_active: !item.is_active }),
    });
    fetchItems(token);
  };

  const filtered = activeTab === 'all' ? items : items.filter(i => i.type === activeTab);

  const stats = {
    total: items.length,
    articles: items.filter(i => i.type === 'article').length,
    videos: items.filter(i => i.type === 'video').length,
    tips: items.filter(i => i.type === 'tip').length,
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
            <Text style={styles.headerTitle}>📢 المحتوى التوعوي</Text>
            <Text style={styles.headerDesc}>إدارة المقالات والفيديوهات والنصائح</Text>
          </View>
        </View>

        {/* إحصائيات */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { borderTopColor: '#1a3a6e' }]}>
            <Text style={styles.statNum}>{stats.total}</Text>
            <Text style={styles.statLbl}>الكل</Text>
          </View>
          <View style={[styles.statCard, { borderTopColor: '#2980b9' }]}>
            <Text style={styles.statNum}>{stats.articles}</Text>
            <Text style={styles.statLbl}>📰 مقالات</Text>
          </View>
          <View style={[styles.statCard, { borderTopColor: '#e74c3c' }]}>
            <Text style={styles.statNum}>{stats.videos}</Text>
            <Text style={styles.statLbl}>🎥 فيديوهات</Text>
          </View>
          <View style={[styles.statCard, { borderTopColor: '#f39c12' }]}>
            <Text style={styles.statNum}>{stats.tips}</Text>
            <Text style={styles.statLbl}>💡 نصائح</Text>
          </View>
        </View>

        {/* تبويبات */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsRow} contentContainerStyle={{ paddingHorizontal: 12, gap: 8 }}>
          {[
            { key: 'all', label: 'الكل' },
            { key: 'article', label: '📰 مقالات' },
            { key: 'video', label: '🎥 فيديوهات' },
            { key: 'tip', label: '💡 نصائح' },
          ].map(tab => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, activeTab === tab.key && styles.tabActive]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>{tab.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* زر إضافة */}
        <TouchableOpacity style={styles.addBtn} onPress={openAdd}>
          <Text style={styles.addBtnText}>+ إضافة محتوى جديد</Text>
        </TouchableOpacity>

        {/* المحتوى */}
        {filtered.length === 0 && (
          <Text style={styles.emptyText}>لا يوجد محتوى بعد</Text>
        )}

        {filtered.map(item => {
          const tc = typeConfig[item.type] || typeConfig['article'];
          return (
            <View key={item.id} style={[styles.card, { borderTopColor: tc.color, opacity: item.is_active ? 1 : 0.6 }]}>
              <View style={styles.cardTop}>
                <View style={[styles.typeBadge, { backgroundColor: tc.bg }]}>
                  <Text style={[styles.typeText, { color: tc.color }]}>{tc.icon} {tc.label}</Text>
                </View>
                <Text style={styles.cardTitle}>{item.title}</Text>
              </View>

              <Text style={styles.cardContent} numberOfLines={2}>{item.content}</Text>

              {item.url && (
                <Text style={styles.cardUrl}>🔗 {item.url}</Text>
              )}

              <Text style={styles.cardDate}>
                📅 {new Date(item.created_at).toLocaleDateString('ar-EG')}
                {'  '}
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
          );
        })}

      </ScrollView>

      {/* Modal إضافة/تعديل */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView>
              <Text style={styles.modalTitle}>{editItem ? '✏️ تعديل المحتوى' : '➕ إضافة محتوى'}</Text>

              {/* نوع المحتوى */}
              <Text style={styles.fieldLabel}>نوع المحتوى</Text>
              <View style={styles.typeRow}>
                {Object.entries(typeConfig).map(([key, val]: any) => (
                  <TouchableOpacity
                    key={key}
                    style={[styles.typeBtn, type === key && { backgroundColor: val.color, borderColor: val.color }]}
                    onPress={() => setType(key)}
                  >
                    <Text style={[styles.typeBtnText, type === key && { color: 'white' }]}>
                      {val.icon} {val.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.fieldLabel}>العنوان *</Text>
              <TextInput style={styles.input} placeholder="أدخل العنوان" value={title} onChangeText={setTitle} textAlign="right" />

              <Text style={styles.fieldLabel}>المحتوى *</Text>
              <TextInput
                style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
                placeholder="أدخل المحتوى..."
                value={content}
                onChangeText={setContent}
                multiline
                textAlign="right"
              />

              {type === 'video' && (
                <>
                  <Text style={styles.fieldLabel}>رابط الفيديو</Text>
                  <TextInput style={styles.input} placeholder="https://..." value={url} onChangeText={setUrl} textAlign="right" />
                </>
              )}
              <Text style={styles.fieldLabel}>الجمهور المستهدف</Text>
              <View style={styles.typeRow}>
                <TouchableOpacity
                  style={[styles.typeBtn, audience === 'all' && { backgroundColor: '#1a3a6e', borderColor: '#1a3a6e' }]}
                  onPress={() => setAudience('all')}
                >
                  <Text style={[styles.typeBtnText, audience === 'all' && { color: 'white' }]}>👥 الكل</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.typeBtn, audience === 'children' && { backgroundColor: '#e67e22', borderColor: '#e67e22' }]}
                  onPress={() => setAudience('children')}
                >
                  <Text style={[styles.typeBtnText, audience === 'children' && { color: 'white' }]}>👧 أطفال</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                style={[styles.typeBtn, isActive && { backgroundColor: '#27ae60', borderColor: '#27ae60' }, { marginBottom: 16 }]}
                onPress={() => setIsActive(!isActive)}
              >
                <Text style={[styles.typeBtnText, isActive && { color: 'white' }]}>
                  {isActive ? '🟢 نشط' : '🔴 معطل'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveBtnText}>💾 حفظ</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.saveBtn, { backgroundColor: '#aaa', marginTop: 8 }]} onPress={() => setShowModal(false)}>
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
  headerDesc: { color: '#Dce8ff', fontSize: 12, marginTop: 2 },
  statsRow: { flexDirection: 'row-reverse', gap: 8, padding: 12, paddingBottom: 0 },
  statCard: {
    flex: 1, backgroundColor: 'white', borderRadius: 10, padding: 10,
    alignItems: 'center', borderTopWidth: 3,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  statNum: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50' },
  statLbl: { fontSize: 9, color: '#888', textAlign: 'center', marginTop: 2 },
  tabsRow: { maxHeight: 48, marginVertical: 8 },
  tab: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    backgroundColor: 'white', borderWidth: 1.5, borderColor: '#ddd',
  },
  tabActive: { backgroundColor: '#1a3a6e', borderColor: '#1a3a6e' },
  tabText: { fontSize: 12, color: '#555' },
  tabTextActive: { color: 'white', fontWeight: 'bold' },
  addBtn: {
    backgroundColor: '#27ae60', margin: 12, marginTop: 4,
    borderRadius: 10, padding: 12, alignItems: 'center',
  },
  addBtnText: { color: 'white', fontWeight: 'bold', fontSize: 14 },
  emptyText: { textAlign: 'center', color: '#aaa', marginTop: 40, fontSize: 14 },
  card: {
    backgroundColor: 'white', margin: 12, marginTop: 0,
    borderRadius: 14, padding: 14, borderTopWidth: 4,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  cardTop: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  cardTitle: { fontSize: 15, fontWeight: 'bold', color: '#2c3e50', flex: 1, textAlign: 'right', marginLeft: 8 },
  typeBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  typeText: { fontSize: 11, fontWeight: 'bold' },
  cardContent: { fontSize: 13, color: '#666', textAlign: 'right', marginBottom: 6, lineHeight: 20 },
  cardUrl: { fontSize: 11, color: '#2980b9', textAlign: 'right', marginBottom: 6 },
  cardDate: { fontSize: 11, color: '#aaa', textAlign: 'right', marginBottom: 10 },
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
  typeRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  typeBtn: {
    flex: 1, borderRadius: 8, padding: 10, alignItems: 'center',
    borderWidth: 1.5, borderColor: '#ddd', backgroundColor: 'white',
  },
  typeBtnText: { fontSize: 12, color: '#555', fontWeight: 'bold' },
  saveBtn: { backgroundColor: '#1a3a6e', padding: 14, borderRadius: 10, alignItems: 'center' },
  saveBtnText: { color: 'white', fontWeight: 'bold', fontSize: 15 },
});