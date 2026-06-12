import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../../constants/api';


export default function LostScreen() {
  const router = useRouter();
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<any>(null);
  const [location, setLocation] = useState('');
  const [lostType, setLostType] = useState('فقدت');

  // Dynamic fields state
  const [dynamicData, setDynamicData] = useState<any>({});

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await fetch('http://192.168.0.103:8000/api/categories', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) {
        setCategories(data.categories);
      }
    } catch (error) {
      Alert.alert('خطأ', 'تعذر تحميل الفئات');
    } finally {
      setLoading(false);
    }
  };

  const handleCategorySelect = (cat: any) => {
    setCategoryId(cat.id);
    setSelectedCategory(cat);
    setDynamicData({}); // Reset fields
  };

  const updateDynamicData = (fieldName: string, value: string) => {
    setDynamicData((prev: any) => ({ ...prev, [fieldName]: value }));
  };

  const handleSubmit = async () => {
    if (!categoryId || !location) {
      Alert.alert('خطأ', 'يرجى اختيار فئة وتحديد الموقع.');
      return;
    }

    // Validate required dynamic fields
    if (selectedCategory && selectedCategory.fields) {
      for (const field of selectedCategory.fields) {
        if (field.required && !dynamicData[field.name]) {
          Alert.alert('خطأ', `يرجى تعبئة حقل: ${field.label}`);
          return;
        }
      }
    }

    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await fetch(`${API_URL}/lost-found`, {

        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          category_id: categoryId,
          type: lostType,
          location: location,
          dynamic_data: dynamicData
        })
      });

      if (response.ok) {
        Alert.alert('تم التسجيل!', 'تم الحفظ بنجاح.');
        router.replace('/home');
      } else {
        Alert.alert('خطأ', 'تعذر حفظ البلاغ');
      }
    } catch (e) {
      Alert.alert('خطأ', 'تعذر الاتصال بالخادم');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.replace('/home')}>
          <Text style={styles.backBtn}>→ رجوع</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{lostType === 'فقدت' ? 'تسجيل مفقودات' : 'تسجيل معثورات'}</Text>
      </View>

      <View style={styles.form}>

        {/* نوع */}
        <View style={styles.typeRow}>
          {['فقدت', 'وجدت'].map(t => (
            <TouchableOpacity
              key={t}
              style={[styles.typeBtn, lostType === t && styles.typeBtnActive]}
              onPress={() => setLostType(t)}
            >
              <Text style={[styles.typeBtnText, lostType === t && styles.typeBtnTextActive]}>
                {t}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* الفئة */}
        <Text style={styles.label}>{lostType === 'فقدت' ? 'فئة المفقود' : 'فئة المعثور عليه'} *</Text>
        {loading ? (
          <ActivityIndicator size="small" color="#1a3a6e" />
        ) : (
          <View style={styles.typesGrid}>
            {categories.map(cat => (
              <TouchableOpacity
                key={cat.id}
                style={[styles.typeCard, categoryId === cat.id && styles.typeCardActive]}
                onPress={() => handleCategorySelect(cat)}
              >
                <Text style={styles.typeIcon}>{cat.icon}</Text>
                <Text style={[styles.typeText, categoryId === cat.id && styles.typeTextActive]}>
                  {cat.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <Text style={styles.label}>{lostType === 'فقدت' ? 'موقع الفقدان' : 'موقع العثور'} *</Text>
        <TextInput
          style={styles.input}
          placeholder={lostType === 'فقدت' ? "أين فقدت العنصر؟" : "أين وجدت العنصر؟"}
          value={location}
          onChangeText={setLocation}
          textAlign="right"
        />

        {/* Dynamic Fields */}
        {selectedCategory && selectedCategory.fields && selectedCategory.fields.map((field: any, index: number) => (
          <View key={index}>
            <Text style={styles.label}>{field.label} {field.required ? '*' : ''}</Text>
            <TextInput
              style={[styles.input, field.type === 'textarea' && styles.textArea]}
              placeholder={`أدخل ${field.label}`}
              value={dynamicData[field.name] || ''}
              onChangeText={(text) => updateDynamicData(field.name, text)}
              textAlign="right"
              keyboardType={field.type === 'number' ? 'numeric' : 'default'}
              multiline={field.type === 'textarea'}
              numberOfLines={field.type === 'textarea' ? 4 : 1}
            />
          </View>
        ))}

        {/* زر الإرسال */}
        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
          <Text style={styles.submitText}>{lostType === 'فقدت' ? 'الإبلاغ عن مفقود' : 'تسجيل عنصر وجدته'}</Text>
        </TouchableOpacity>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#f0f4f8' },
  header: {
    backgroundColor: '#1a3a6e',
    padding: 20,
    paddingTop: 50,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: { color: 'white', fontSize: 16 },
  headerTitle: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  form: { padding: 16 },
  typeRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  typeBtn: {
    flex: 1, padding: 12, borderRadius: 8,
    borderWidth: 1.5, borderColor: '#ddd', alignItems: 'center',
    backgroundColor: 'white',
  },
  typeBtnActive: { backgroundColor: '#1a3a6e', borderColor: '#1a3a6e' },
  typeBtnText: { fontSize: 15, fontWeight: 'bold', color: '#555' },
  typeBtnTextActive: { color: 'white' },
  label: { fontSize: 14, fontWeight: 'bold', color: '#333', marginBottom: 8, textAlign: 'right' },
  typesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  typeCard: {
    width: '30%', padding: 12, borderRadius: 10,
    backgroundColor: 'white', alignItems: 'center',
    borderWidth: 1.5, borderColor: '#ddd',
  },
  typeCardActive: { borderColor: '#1a3a6e', backgroundColor: '#eef2ff' },
  typeIcon: { fontSize: 24, marginBottom: 4 },
  typeText: { fontSize: 12, color: '#555', textAlign: 'center' },
  typeTextActive: { color: '#1a3a6e', fontWeight: 'bold' },
  input: {
    backgroundColor: 'white', borderWidth: 1.5, borderColor: '#ddd',
    borderRadius: 8, padding: 12, fontSize: 14, marginBottom: 16, color: '#333',
  },
  textArea: { height: 100, textAlignVertical: 'top' },
  submitBtn: {
    backgroundColor: '#1a3a6e', padding: 15,
    borderRadius: 10, alignItems: 'center',
    marginTop: 10,
  },
  submitText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
});