import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, TextInput, Modal, Animated } from 'react-native';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../../constants/api';


const categoryColors: any = {
  'حريق': { color: '#e74c3c', bg: '#fdedec', icon: '🔥' },
  'حادث': { color: '#2980b9', bg: '#ebf5fb', icon: '🚗' },
  'سرقة': { color: '#8e44ad', bg: '#f4ebf7', icon: '🔓' },
  'إلكترونية': { color: '#16a085', bg: '#e8f8f5', icon: '💻' },
  'هاتف': { color: '#2980b9', bg: '#ebf5fb', icon: '📱' },
  'محفظة': { color: '#e67e22', bg: '#fdf2e9', icon: '👛' },
  'مفاتيح': { color: '#27ae60', bg: '#e9f7ef', icon: '🔑' },
  'حقيبة': { color: '#8e44ad', bg: '#f4ebf7', icon: '👜' },
};

const getColor = (name: string) => categoryColors[name] || { color: '#1a3a6e', bg: '#e8edf6', icon: '📦' };

const fieldTypes = ['text', 'number', 'textarea', 'date', 'select'];
const fieldTypeLabels: any = { text: 'نص', number: 'رقم', textarea: 'نص طويل', date: 'تاريخ', select: 'اختيار' };

export default function AdminCategoriesScreen() {
  const router = useRouter();
  const [categories, setCategories] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const [showAddCat, setShowAddCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('📦');

  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [showFieldsModal, setShowFieldsModal] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldType, setNewFieldType] = useState('text');
  const [newFieldRequired, setNewFieldRequired] = useState(true);

  useEffect(() => { fetchCategories(); }, []);

  useEffect(() => {
    if (search) {
      setFiltered(categories.filter(c => c.name.includes(search)));
    } else {
      setFiltered(categories);
    }
  }, [search, categories]);

  const fetchCategories = async () => {
    try {
      const t = await AsyncStorage.getItem('userToken');
      setToken(t);
      const response = await fetch(`${API_URL}/categories`, {

        headers: { 'Authorization': `Bearer ${t}` }
      });
      const data = await response.json();
      if (response.ok) {
        setCategories(data.categories);
        setFiltered(data.categories);
      }
    } catch (e) {
      Alert.alert('خطأ', 'فشل جلب الفئات');
    }
  };

  const handleAddCategory = async () => {
    if (!newCatName) return;
    try {
      const response = await fetch(`${API_URL}/admin/categories`, {

        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ name: newCatName, icon: newCatIcon, fields: [] })
      });
      if (response.ok) {
        setShowAddCat(false);
        setNewCatName('');
        fetchCategories();
      }
    } catch (e) {
      Alert.alert('خطأ', 'فشل الاتصال');
    }
  };

  const handleDeleteCategory = async (id: number) => {
    Alert.alert('تأكيد', 'هل أنت متأكد من الحذف؟', [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'حذف', style: 'destructive', onPress: async () => {
          await fetch(`${API_URL}/admin/categories/${id}`, {

            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
          });
          fetchCategories();
        }
      }
    ]);
  };

  const handleUpdateFields = async (category: any, newFields: any[]) => {
    try {
      const response = await fetch(`${API_URL}/admin/categories/${category.id}`, {

        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ name: category.name, icon: category.icon, fields: newFields })
      });
      if (response.ok) {
        setEditingCategory({ ...category, fields: newFields });
        fetchCategories();
      }
    } catch (e) {
      Alert.alert('خطأ', 'فشل التحديث');
    }
  };

  const addField = () => {
    if (!newFieldName || !newFieldLabel) return;
    const newFields = [...(editingCategory.fields || []), {
      name: newFieldName, label: newFieldLabel,
      type: newFieldType, required: newFieldRequired
    }];
    handleUpdateFields(editingCategory, newFields);
    setNewFieldName('');
    setNewFieldLabel('');
  };

  const removeField = (index: number) => {
    const newFields = [...(editingCategory.fields || [])];
    newFields.splice(index, 1);
    handleUpdateFields(editingCategory, newFields);
  };

  const stats = {
    total: categories.length,
    fields: categories.reduce((acc, c) => acc + (c.fields?.length || 0), 0),
    active: categories.length,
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
            <Text style={styles.headerTitle}>⚙️ إدارة الحقول الديناميكية</Text>
            <Text style={styles.headerDesc}>إدارة فئات المفقودات وحقولها</Text>
          </View>
        </View>

        {/* إحصائيات */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { borderTopColor: '#1a3a6e' }]}>
            <Text style={styles.statNum}>{stats.total}</Text>
            <Text style={styles.statLbl}>📂 الفئات</Text>
          </View>
          <View style={[styles.statCard, { borderTopColor: '#e67e22' }]}>
            <Text style={styles.statNum}>{stats.fields}</Text>
            <Text style={styles.statLbl}>📝 الحقول</Text>
          </View>
          <View style={[styles.statCard, { borderTopColor: '#27ae60' }]}>
            <Text style={styles.statNum}>{stats.active}</Text>
            <Text style={styles.statLbl}>👮 النشطة</Text>
          </View>
          <View style={[styles.statCard, { borderTopColor: '#8e44ad' }]}>
            <Text style={styles.statNum}>✅</Text>
            <Text style={styles.statLbl}>⚡ مفعلة</Text>
          </View>
        </View>

        {/* بحث */}
        <TextInput
          style={styles.searchInput}
          placeholder="🔍 ابحث عن فئة..."
          value={search}
          onChangeText={setSearch}
          textAlign="right"
        />

        {/* الفئات */}
        <View style={styles.sectionHeader}>
          <TouchableOpacity style={styles.addBtn} onPress={() => setShowAddCat(!showAddCat)}>
            <Text style={styles.addBtnText}>{showAddCat ? '✕ إلغاء' : '+ فئة جديدة'}</Text>
          </TouchableOpacity>
          <Text style={styles.sectionTitle}>الفئات المتوفرة</Text>
        </View>

        {/* فورم إضافة فئة */}
        {showAddCat && (
          <View style={styles.addCatCard}>
            <TextInput style={styles.input} placeholder="اسم الفئة (مثال: محفظة)" value={newCatName} onChangeText={setNewCatName} textAlign="right" />
            <TextInput style={styles.input} placeholder="أيقونة (مثال: 👛)" value={newCatIcon} onChangeText={setNewCatIcon} textAlign="right" />
            <TouchableOpacity style={styles.saveBtn} onPress={handleAddCategory}>
              <Text style={styles.saveBtnText}>💾 حفظ الفئة</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* كروت الفئات */}
        <View style={styles.grid}>
          {filtered.map(cat => {
            const cc = getColor(cat.name);
            return (
              <View key={cat.id} style={[styles.catCard, { borderTopColor: cc.color }]}>
                <View style={styles.catCardTop}>
                  <View style={[styles.catIconBg, { backgroundColor: cc.bg }]}>
                    <Text style={styles.catIcon}>{cat.icon || cc.icon}</Text>
                  </View>
                  <View style={styles.catInfo}>
                    <Text style={[styles.catName, { color: cc.color }]}>{cat.name}</Text>
                    <Text style={styles.catFieldCount}>عدد الحقول: {cat.fields?.length || 0}</Text>
                  </View>
                </View>

                <View style={styles.catBtns}>
                  <TouchableOpacity
                    style={[styles.catBtn, { backgroundColor: cc.color }]}
                    onPress={() => { setEditingCategory(cat); setShowFieldsModal(true); }}
                  >
                    <Text style={styles.catBtnText}>⚙️ الحقول</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.catBtn, { backgroundColor: '#27ae60' }]}
                    onPress={() => { setEditingCategory(cat); setShowPreview(true); }}
                  >
                    <Text style={styles.catBtnText}>👁️ معاينة</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.catBtn, { backgroundColor: '#e74c3c' }]}
                    onPress={() => handleDeleteCategory(cat.id)}
                  >
                    <Text style={styles.catBtnText}>🗑️</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>

      </ScrollView>

      {/* Modal إدارة الحقول */}
      <Modal visible={showFieldsModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView>
              <Text style={styles.modalTitle}>⚙️ حقول: {editingCategory?.name}</Text>

              {/* قائمة الحقول */}
              {(editingCategory?.fields || []).map((field: any, idx: number) => (
                <View key={idx} style={styles.fieldRow}>
                  <TouchableOpacity onPress={() => removeField(idx)} style={styles.delFieldBtn}>
                    <Text style={styles.delFieldText}>حذف</Text>
                  </TouchableOpacity>
                  <View style={styles.fieldInfo}>
                    <Text style={styles.fieldLabel}>{field.label}</Text>
                    <Text style={styles.fieldMeta}>{field.name} • {fieldTypeLabels[field.type] || field.type} {field.required ? '• مطلوب' : ''}</Text>
                  </View>
                  <Text style={styles.fieldIcon}>📌</Text>
                </View>
              ))}

              {/* إضافة حقل */}
              <View style={styles.addFieldBox}>
                <Text style={styles.addFieldTitle}>➕ إضافة حقل جديد</Text>
                <TextInput style={styles.input} placeholder="اسم برمجي (مثال: phone_number)" value={newFieldName} onChangeText={setNewFieldName} textAlign="right" />
                <TextInput style={styles.input} placeholder="اسم العرض (مثال: رقم الهاتف)" value={newFieldLabel} onChangeText={setNewFieldLabel} textAlign="right" />

                <Text style={styles.fieldTypeLabel}>نوع الحقل:</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    {fieldTypes.map(t => (
                      <TouchableOpacity
                        key={t}
                        style={[styles.typeBtn, newFieldType === t && styles.typeBtnActive]}
                        onPress={() => setNewFieldType(t)}
                      >
                        <Text style={[styles.typeBtnText, newFieldType === t && styles.typeBtnTextActive]}>
                          {fieldTypeLabels[t]}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>

                <TouchableOpacity
                  style={[styles.typeBtn, newFieldRequired && styles.typeBtnActive, { marginBottom: 12 }]}
                  onPress={() => setNewFieldRequired(!newFieldRequired)}
                >
                  <Text style={[styles.typeBtnText, newFieldRequired && styles.typeBtnTextActive]}>
                    {newFieldRequired ? '✔ مطلوب' : 'اختياري'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.saveBtn} onPress={addField}>
                  <Text style={styles.saveBtnText}>إضافة الحقل</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={[styles.saveBtn, { backgroundColor: '#aaa', marginTop: 8 }]} onPress={() => setShowFieldsModal(false)}>
                <Text style={styles.saveBtnText}>إغلاق</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal معاينة الفورم */}
      <Modal visible={showPreview} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView>
              <Text style={styles.modalTitle}>👁️ معاينة: {editingCategory?.name}</Text>
              <Text style={styles.previewDesc}>هكذا سيظهر الفورم للمستخدم:</Text>

              {(editingCategory?.fields || []).map((field: any, idx: number) => (
                <View key={idx} style={styles.previewField}>
                  <Text style={styles.previewLabel}>
                    {field.label} {field.required ? '*' : ''}
                  </Text>
                  <View style={styles.previewInput}>
                    <Text style={styles.previewPlaceholder}>
                      {field.type === 'textarea' ? 'أدخل نصاً...' :
                        field.type === 'date' ? 'اختر تاريخ' :
                          field.type === 'select' ? 'اختر...' :
                            `أدخل ${field.label}`}
                    </Text>
                  </View>
                </View>
              ))}

              {(!editingCategory?.fields || editingCategory.fields.length === 0) && (
                <Text style={{ textAlign: 'center', color: '#888', marginTop: 20 }}>لا توجد حقول بعد</Text>
              )}

              <TouchableOpacity style={[styles.saveBtn, { backgroundColor: '#aaa', marginTop: 16 }]} onPress={() => setShowPreview(false)}>
                <Text style={styles.saveBtnText}>إغلاق</Text>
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
  addCatCard: {
    backgroundColor: 'white', margin: 12, marginTop: 0,
    borderRadius: 12, padding: 16,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, elevation: 3,
  },
  grid: { paddingHorizontal: 12, gap: 12 },
  catCard: {
    backgroundColor: 'white', borderRadius: 14, padding: 16,
    borderTopWidth: 4, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  catCardTop: { flexDirection: 'row-reverse', alignItems: 'center', gap: 12, marginBottom: 12 },
  catIconBg: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
  catIcon: { fontSize: 28 },
  catInfo: { flex: 1, alignItems: 'flex-end' },
  catName: { fontSize: 16, fontWeight: 'bold' },
  catFieldCount: { fontSize: 12, color: '#888', marginTop: 2 },
  catBtns: { flexDirection: 'row', gap: 8 },
  catBtn: { flex: 1, borderRadius: 8, padding: 8, alignItems: 'center' },
  catBtnText: { color: 'white', fontWeight: 'bold', fontSize: 12 },
  input: {
    backgroundColor: '#f9f9f9', borderWidth: 1, borderColor: '#ddd',
    borderRadius: 8, padding: 10, marginBottom: 10, textAlign: 'right',
  },
  saveBtn: { backgroundColor: '#1a3a6e', padding: 12, borderRadius: 8, alignItems: 'center' },
  saveBtnText: { color: 'white', fontWeight: 'bold' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: 'white', borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: 20, maxHeight: '85%',
  },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#1a3a6e', textAlign: 'center', marginBottom: 16 },
  fieldRow: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 10,
    backgroundColor: '#f8f9fa', borderRadius: 10, padding: 12, marginBottom: 8,
  },
  fieldIcon: { fontSize: 18 },
  fieldInfo: { flex: 1, alignItems: 'flex-end' },
  fieldLabel: { fontSize: 14, fontWeight: 'bold', color: '#333' },
  fieldMeta: { fontSize: 11, color: '#888', marginTop: 2 },
  delFieldBtn: { backgroundColor: '#e74c3c', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6 },
  delFieldText: { color: 'white', fontSize: 12 },
  addFieldBox: { backgroundColor: '#eef2ff', borderRadius: 12, padding: 14, marginTop: 12 },
  addFieldTitle: { fontSize: 14, fontWeight: 'bold', color: '#1a3a6e', textAlign: 'right', marginBottom: 10 },
  fieldTypeLabel: { fontSize: 13, fontWeight: 'bold', color: '#333', textAlign: 'right', marginBottom: 6 },
  typeBtn: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8,
    borderWidth: 1.5, borderColor: '#ddd', backgroundColor: 'white',
  },
  typeBtnActive: { backgroundColor: '#1a3a6e', borderColor: '#1a3a6e' },
  typeBtnText: { color: '#555', fontSize: 12 },
  typeBtnTextActive: { color: 'white', fontWeight: 'bold' },
  previewDesc: { fontSize: 12, color: '#888', textAlign: 'center', marginBottom: 16 },
  previewField: { marginBottom: 14 },
  previewLabel: { fontSize: 13, fontWeight: 'bold', color: '#333', textAlign: 'right', marginBottom: 6 },
  previewInput: {
    backgroundColor: '#f5f7fa', borderWidth: 1.5, borderColor: '#ddd',
    borderRadius: 8, padding: 12,
  },
  previewPlaceholder: { color: '#aaa', fontSize: 13, textAlign: 'right' },
});