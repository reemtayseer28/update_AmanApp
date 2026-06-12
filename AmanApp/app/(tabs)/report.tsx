import * as ImagePicker from 'expo-image-picker';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, Platform, Switch, Image } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../../constants/api';


const showAlert = (title: string, message: string) => {
  if (Platform.OS === 'web') window.alert(`${title}: ${message}`);
  else Alert.alert(title, message);
};

const dynamicFields: any = {
  'سرقة': [
    { key: 'stolen_items', label: 'ماذا سُرق؟', placeholder: 'اذكر الأشياء المسروقة', multiline: false },
    { key: 'item_description', label: 'وصف المسروقات', placeholder: 'لون، شكل، تفاصيل...', multiline: true },
    { key: 'witnesses', label: 'هل يوجد شهود؟', placeholder: 'نعم/لا', multiline: false },
  ],
  'حادث مروري': [
    { key: 'plate_number', label: 'رقم اللوحة', placeholder: 'أدخل رقم اللوحة', multiline: false },
    { key: 'car_type', label: 'نوع السيارة', placeholder: 'موديل ولون السيارة', multiline: false },
    { key: 'injuries', label: 'هل يوجد مصابون؟', placeholder: 'نعم/لا، عدد المصابين', multiline: false },
    { key: 'affected_count', label: 'عدد الأشخاص المتضررين', placeholder: 'أدخل العدد', multiline: false },
  ],
  'حريق': [
    { key: 'fire_size', label: 'حجم الحريق', placeholder: 'صغير / متوسط / كبير', multiline: false },
    { key: 'people_inside', label: 'هل يوجد أشخاص داخل المبنى؟', placeholder: 'نعم/لا', multiline: false },
    { key: 'affected_count', label: 'عدد الأشخاص المتضررين', placeholder: 'أدخل العدد', multiline: false },
  ],
  'إزعاج': [
    { key: 'noise_type', label: 'نوع الإزعاج', placeholder: 'ضوضاء / شجار / موسيقى...', multiline: false },
    { key: 'is_repeated', label: 'هل هو متكرر؟', placeholder: 'نعم/لا', multiline: false },
  ],
  'جرائم إلكترونية': [
    { key: 'crime_type', label: 'نوع الجريمة', placeholder: 'احتيال / اختراق / تحرش...', multiline: false },
    { key: 'website', label: 'الموقع الإلكتروني', placeholder: 'رابط أو اسم الموقع', multiline: false },
  ],
  'أخرى': [],
};

const priorities = ['منخفضة', 'متوسطة', 'مرتفعة'];
const priorityColors = ['#27ae60', '#e67e22', '#e74c3c'];

export default function ReportScreen() {
  const router = useRouter();
  const [reportType, setReportType] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [priority, setPriority] = useState(1);
  const [extraFields, setExtraFields] = useState<any>({});
  const [incidentDate, setIncidentDate] = useState('');
  const [incidentTime, setIncidentTime] = useState('');
  const [isOngoing, setIsOngoing] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [imagesBase64, setImagesBase64] = useState<string[]>([]);

  const reportTypes = [
    { id: 'سرقة', icon: '🔓' },
    { id: 'حادث مروري', icon: '🚗' },
    { id: 'حريق', icon: '🔥' },
    { id: 'إزعاج', icon: '📢' },
    { id: 'جرائم إلكترونية', icon: '💻' },
    { id: 'أخرى', icon: '📌' },
  ];

  const handleTypeSelect = (type: string) => {
    setReportType(type);
    setExtraFields({});
  };

  const handlePickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showAlert('تنبيه', 'يجب السماح بالوصول للصور');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.7,
      base64: true,
    });
    if (!result.canceled) {
      setImages([...images, ...result.assets.map(a => a.uri)]);
      setImagesBase64([...imagesBase64, ...result.assets.map(a => a.base64 || '')]);
    }
  };

  const handleSubmit = async () => {
    if (!reportType || !title || !description || !location) {
      showAlert('خطأ', 'يرجى تعبئة جميع الحقول الإلزامية');
      return;
    }

    try {
      const token = await AsyncStorage.getItem('userToken');
      if (!token) { showAlert('تنبيه', 'يجب تسجيل الدخول أولاً'); return; }

      const formData = new FormData();
      formData.append('type', reportType);
      formData.append('title', title);
      formData.append('description', description);
      formData.append('location', location);
      formData.append('priority', priorities[priority]);
      formData.append('extra_data', JSON.stringify({
        ...extraFields,
        incident_date: incidentDate,
        incident_time: incidentTime,
        is_ongoing: isOngoing,
      }));

      images.forEach((uri, index) => {
        if (Platform.OS === 'web' && imagesBase64[index]) {
          const base64 = imagesBase64[index];
          const byteString = atob(base64);
          const ab = new ArrayBuffer(byteString.length);
          const ia = new Uint8Array(ab);
          for (let i = 0; i < byteString.length; i++) ia[i] = byteString.charCodeAt(i);
          const blob = new Blob([ab], { type: 'image/jpeg' });
          formData.append('images[]', blob, `image_${index}.jpg`);
        } else {
          const filename = uri.split('/').pop() || `image_${index}.jpg`;
          const match = /\.(\w+)$/.exec(filename);
          const type = match ? `image/${match[1]}` : 'image/jpeg';
          formData.append('images[]', { uri, name: filename, type } as any);
        }
      });

      const response = await fetch(`${API_URL}/reports`, {
        method: 'POST',

        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
        body: formData,
      });

      if (response.ok) {
        showAlert('✅ تم الإرسال', 'تم إرسال بلاغك بنجاح!');
        router.back();
      } else {
        const err = await response.json();
        showAlert('خطأ', err.message || 'حدث خطأ');
      }
    } catch (e) {
      showAlert('خطأ', 'فشل الاتصال بالخادم');
    }
  };

  return (
    <View style={styles.wrapper}>
      <ScrollView contentContainerStyle={styles.container}>

        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.replace('/home')}>
            <Text style={styles.backBtn}>→ رجوع</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>تقديم بلاغ جديد</Text>
        </View>

        <View style={styles.form}>

          <Text style={styles.label}>نوع البلاغ *</Text>
          <View style={styles.typesGrid}>
            {reportTypes.map(type => (
              <TouchableOpacity
                key={type.id}
                style={[styles.typeCard, reportType === type.id && styles.typeCardActive]}
                onPress={() => handleTypeSelect(type.id)}
              >
                <Text style={styles.typeIcon}>{type.icon}</Text>
                <Text style={[styles.typeText, reportType === type.id && styles.typeTextActive]}>{type.id}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {reportType && dynamicFields[reportType]?.map((field: any) => (
            <View key={field.key}>
              <Text style={styles.label}>{field.label}</Text>
              <TextInput
                style={[styles.input, field.multiline && styles.textAreaSmall]}
                placeholder={field.placeholder}
                value={extraFields[field.key] || ''}
                onChangeText={(val) => setExtraFields({ ...extraFields, [field.key]: val })}
                multiline={field.multiline}
                numberOfLines={field.multiline ? 2 : 1}
                textAlign="right"
              />
            </View>
          ))}

          <Text style={styles.label}>عنوان البلاغ *</Text>
          <TextInput style={styles.input} placeholder="عنوان مختصر" value={title} onChangeText={setTitle} textAlign="right" />

          <Text style={styles.label}>تفاصيل البلاغ *</Text>
          <TextInput style={[styles.input, styles.textAreaSmall]} placeholder="اكتب التفاصيل..." value={description} onChangeText={setDescription} multiline numberOfLines={3} textAlign="right" />

          <Text style={styles.label}>الموقع *</Text>
          <TextInput style={styles.input} placeholder="موقع الحادثة" value={location} onChangeText={setLocation} textAlign="right" />

          <Text style={styles.label}>📷 إرفاق صور</Text>
          <TouchableOpacity style={styles.uploadBtn} onPress={handlePickImage}>
            <Text style={styles.uploadBtnText}>+ إضافة صورة</Text>
          </TouchableOpacity>
          {images.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
              {images.map((uri, index) => (
                <View key={index} style={styles.imagePreview}>
                  <Image source={{ uri }} style={styles.previewImg} />
                  <TouchableOpacity
                    style={styles.removeImg}
                    onPress={() => {
                      setImages(images.filter((_, i) => i !== index));
                      setImagesBase64(imagesBase64.filter((_, i) => i !== index));
                    }}
                  >
                    <Text style={{ color: 'white', fontSize: 12 }}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          )}

          <Text style={styles.label}>🕒 متى حدثت المشكلة؟</Text>
          <View style={styles.row}>
            <TextInput style={[styles.input, styles.halfInput]} placeholder="الوقت (14:30)" value={incidentTime} onChangeText={setIncidentTime} textAlign="right" />
            <TextInput style={[styles.input, styles.halfInput]} placeholder="التاريخ (2026-04-20)" value={incidentDate} onChangeText={setIncidentDate} textAlign="right" />
          </View>

          <View style={styles.switchRow}>
            <Switch value={isOngoing} onValueChange={setIsOngoing} trackColor={{ true: '#e74c3c' }} />
            <Text style={styles.switchLabel}>🔴 هل الحالة مستمرة الآن؟</Text>
          </View>

          <Text style={styles.label}>الأولوية</Text>
          <View style={styles.priorityRow}>
            {priorities.map((p, i) => (
              <TouchableOpacity
                key={p}
                style={[styles.priorityBtn, priority === i && { backgroundColor: priorityColors[i], borderColor: priorityColors[i] }]}
                onPress={() => setPriority(i)}
              >
                <Text style={[styles.priorityText, priority === i && styles.priorityTextActive]}>{p}</Text>
              </TouchableOpacity>
            ))}
          </View>

        </View>
        <View style={{ height: 80 }} />
      </ScrollView>

      <View style={styles.submitContainer}>
        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
          <Text style={styles.submitText}>🚨 إرسال البلاغ الآن</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: '#f0f4f8' },
  container: { flexGrow: 1 },
  header: {
    backgroundColor: '#1a3a6e', padding: 16, paddingTop: 50,
    flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between',
  },
  backBtn: { color: 'white', fontSize: 16 },
  headerTitle: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  form: { padding: 12 },
  label: { fontSize: 13, fontWeight: 'bold', color: '#333', marginBottom: 5, textAlign: 'right' },
  typesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  typeCard: {
    width: '30%', paddingVertical: 8, paddingHorizontal: 4, borderRadius: 10,
    backgroundColor: 'white', alignItems: 'center', borderWidth: 1.5, borderColor: '#ddd',
  },
  typeCardActive: { borderColor: '#1a3a6e', backgroundColor: '#eef2ff' },
  typeIcon: { fontSize: 20, marginBottom: 2 },
  typeText: { fontSize: 11, color: '#555', textAlign: 'center' },
  typeTextActive: { color: '#1a3a6e', fontWeight: 'bold' },
  input: {
    backgroundColor: 'white', borderWidth: 1.5, borderColor: '#ddd',
    borderRadius: 8, padding: 10, fontSize: 13, marginBottom: 10, color: '#333',
  },
  textAreaSmall: { height: 70, textAlignVertical: 'top' },
  row: { flexDirection: 'row-reverse', gap: 8 },
  halfInput: { flex: 1 },
  switchRow: {
    flexDirection: 'row-reverse', alignItems: 'center',
    backgroundColor: 'white', borderRadius: 8, padding: 10,
    marginBottom: 10, gap: 10,
  },
  switchLabel: { fontSize: 13, color: '#333', flex: 1, textAlign: 'right' },
  priorityRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  priorityBtn: {
    flex: 1, padding: 8, borderRadius: 8,
    borderWidth: 1.5, borderColor: '#ddd', alignItems: 'center',
  },
  priorityText: { fontSize: 12, color: '#555' },
  priorityTextActive: { color: 'white', fontWeight: 'bold' },
  uploadBtn: {
    backgroundColor: 'white', borderWidth: 1.5, borderColor: '#1a3a6e',
    borderStyle: 'dashed', borderRadius: 8, padding: 12,
    alignItems: 'center', marginBottom: 10,
  },
  uploadBtnText: { color: '#1a3a6e', fontWeight: 'bold', fontSize: 13 },
  imagePreview: { marginRight: 8, position: 'relative' },
  previewImg: { width: 70, height: 70, borderRadius: 8 },
  removeImg: {
    position: 'absolute', top: -5, right: -5,
    backgroundColor: '#e74c3c', borderRadius: 10,
    width: 20, height: 20, alignItems: 'center', justifyContent: 'center',
  },
  submitContainer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    padding: 12, backgroundColor: 'white',
    borderTopWidth: 1, borderTopColor: '#eee',
  },
  submitBtn: {
    backgroundColor: '#1a3a6e', padding: 14,
    borderRadius: 12, alignItems: 'center',
  },
  submitText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
});