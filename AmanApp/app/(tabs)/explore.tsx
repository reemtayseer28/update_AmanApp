import { View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput, Modal, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { API_URL } from '../../constants/api';


const typeConfig: any = {
  'article': { label: 'مقال', icon: '📰', color: '#2980b9', bg: '#ebf5fb' },
  'video': { label: 'فيديو', icon: '🎥', color: '#e74c3c', bg: '#fdedec' },
  'tip': { label: 'نصيحة', icon: '💡', color: '#f39c12', bg: '#fef5e7' },
};

export default function ExploreScreen() {
  const router = useRouter();
  const [items, setItems] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [selectedItem, setSelectedItem] = useState<any>(null);

  useEffect(() => { fetchItems(); }, []);

  useEffect(() => {
    let result = items;
    if (activeTab !== 'all') result = result.filter(i => i.type === activeTab);
    if (search) result = result.filter(i => i.title.includes(search) || i.content.includes(search));
    setFiltered(result);
  }, [activeTab, search, items]);

  const fetchItems = async () => {
    try {
      const response = await fetch(`${API_URL}/awareness`);

      const data = await response.json();
      if (response.ok) {
        setItems(data.items);
        setFiltered(data.items);
      }
    } catch (e) {
      console.log('فشل جلب المحتوى');
    }
  };

  const tips = items.filter(i => i.type === 'tip').slice(0, 3);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.replace('/home')}>
            <Text style={styles.backBtn}>→ رجوع</Text>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>🌟 استكشف</Text>
            <Text style={styles.headerDesc}>محتوى توعوي من الشرطة المجتمعية</Text>
          </View>
        </View>

        {/* نصائح سريعة */}
        {tips.length > 0 && (
          <View style={styles.tipsSection}>
            <Text style={styles.sectionTitle}>💡 نصائح سريعة</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 12 }}>
              {tips.map(tip => (
                <TouchableOpacity key={tip.id} style={styles.tipCard} onPress={() => setSelectedItem(tip)}>
                  <Text style={styles.tipIcon}>💡</Text>
                  <Text style={styles.tipTitle} numberOfLines={2}>{tip.title}</Text>
                  <Text style={styles.tipContent} numberOfLines={2}>{tip.content}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* بحث */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="🔍 ابحث في المحتوى..."
            value={search}
            onChangeText={setSearch}
            textAlign="right"
          />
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

        {/* المحتوى */}
        <View style={styles.contentList}>
          {filtered.length === 0 && (
            <Text style={styles.emptyText}>لا يوجد محتوى</Text>
          )}

          {filtered.map(item => {
            const tc = typeConfig[item.type] || typeConfig['article'];
            return (
              <TouchableOpacity key={item.id} style={[styles.card, { borderTopColor: tc.color }]} onPress={() => setSelectedItem(item)}>
                <View style={styles.cardTop}>
                  <View style={[styles.typeBadge, { backgroundColor: tc.bg }]}>
                    <Text style={[styles.typeText, { color: tc.color }]}>{tc.icon} {tc.label}</Text>
                  </View>
                  <Text style={styles.cardDate}>{new Date(item.created_at).toLocaleDateString('ar-EG')}</Text>
                </View>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardPreview} numberOfLines={2}>{item.content}</Text>
                {item.type === 'video' && item.url && (
                  <View style={styles.videoTag}>
                    <Text style={styles.videoTagText}>▶ مشاهدة الفيديو</Text>
                  </View>
                )}
                <Text style={styles.readMore}>اقرأ المزيد ←</Text>
              </TouchableOpacity>
            );
          })}
        </View>

      </ScrollView>

      {/* Modal عرض المحتوى */}
      <Modal visible={!!selectedItem} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView>
              {selectedItem && (() => {
                const tc = typeConfig[selectedItem.type] || typeConfig['article'];
                return (
                  <>
                    <View style={[styles.modalTypeTag, { backgroundColor: tc.bg }]}>
                      <Text style={[styles.modalTypeText, { color: tc.color }]}>{tc.icon} {tc.label}</Text>
                    </View>
                    <Text style={styles.modalTitle}>{selectedItem.title}</Text>
                    <Text style={styles.modalDate}>📅 {new Date(selectedItem.created_at).toLocaleDateString('ar-EG')}</Text>
                    <Text style={styles.modalContent}>{selectedItem.content}</Text>
                    {selectedItem.url && (
                      <TouchableOpacity
                        style={[styles.videoBtn, { backgroundColor: tc.color }]}
                        onPress={() => Linking.openURL(selectedItem.url)}
                      >
                        <Text style={styles.videoBtnText}>
                          {selectedItem.type === 'video' ? '▶ مشاهدة الفيديو' : '🔗 فتح الرابط'}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </>
                );
              })()}
              <TouchableOpacity style={styles.closeBtn} onPress={() => setSelectedItem(null)}>
                <Text style={styles.closeBtnText}>إغلاق</Text>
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
  tipsSection: { marginTop: 12 },
  sectionTitle: { fontSize: 15, fontWeight: 'bold', color: '#1a3a6e', textAlign: 'right', paddingHorizontal: 12, marginBottom: 8 },
  tipCard: {
    width: 160, backgroundColor: '#fffde7', borderRadius: 14, padding: 14,
    borderWidth: 1.5, borderColor: '#f39c12',
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  tipIcon: { fontSize: 24, marginBottom: 6 },
  tipTitle: { fontSize: 13, fontWeight: 'bold', color: '#333', textAlign: 'right', marginBottom: 4 },
  tipContent: { fontSize: 11, color: '#666', textAlign: 'right', lineHeight: 16 },
  searchContainer: { padding: 12, paddingBottom: 0 },
  searchInput: {
    backgroundColor: 'white', borderWidth: 1.5, borderColor: '#ddd',
    borderRadius: 10, padding: 10, fontSize: 13,
  },
  tabsRow: { maxHeight: 48, marginVertical: 8 },
  tab: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    backgroundColor: 'white', borderWidth: 1.5, borderColor: '#ddd',
  },
  tabActive: { backgroundColor: '#1a3a6e', borderColor: '#1a3a6e' },
  tabText: { fontSize: 12, color: '#555' },
  tabTextActive: { color: 'white', fontWeight: 'bold' },
  contentList: { paddingHorizontal: 12, gap: 12 },
  emptyText: { textAlign: 'center', color: '#aaa', marginTop: 40, fontSize: 14 },
  card: {
    backgroundColor: 'white', borderRadius: 14, padding: 14, borderTopWidth: 4,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
    marginBottom: 12,
  },
  cardTop: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  typeBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  typeText: { fontSize: 11, fontWeight: 'bold' },
  cardDate: { fontSize: 11, color: '#aaa' },
  cardTitle: { fontSize: 15, fontWeight: 'bold', color: '#2c3e50', textAlign: 'right', marginBottom: 6 },
  cardPreview: { fontSize: 13, color: '#666', textAlign: 'right', lineHeight: 20, marginBottom: 8 },
  videoTag: { backgroundColor: '#fdedec', borderRadius: 8, padding: 8, alignItems: 'center', marginBottom: 8 },
  videoTagText: { color: '#e74c3c', fontWeight: 'bold', fontSize: 13 },
  readMore: { color: '#1a3a6e', fontWeight: 'bold', fontSize: 12, textAlign: 'left' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: 'white', borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: 20, maxHeight: '85%',
  },
  modalTypeTag: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, alignSelf: 'flex-end', marginBottom: 10 },
  modalTypeText: { fontSize: 13, fontWeight: 'bold' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#2c3e50', textAlign: 'right', marginBottom: 8 },
  modalDate: { fontSize: 12, color: '#aaa', textAlign: 'right', marginBottom: 14 },
  modalContent: { fontSize: 15, color: '#444', textAlign: 'right', lineHeight: 26, marginBottom: 16 },
  videoBtn: { borderRadius: 12, padding: 14, alignItems: 'center', marginBottom: 12 },
  videoBtnText: { color: 'white', fontWeight: 'bold', fontSize: 15 },
  closeBtn: { backgroundColor: '#1a3a6e', padding: 14, borderRadius: 12, alignItems: 'center' },
  closeBtnText: { color: 'white', fontWeight: 'bold', fontSize: 15 },
});