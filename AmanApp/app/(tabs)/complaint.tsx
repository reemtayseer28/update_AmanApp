import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';

export default function ComplaintScreen() {
  const router = useRouter();
  const [complaintType, setComplaintType] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const complaintTypes = [
    { id: 'جرائم إلكترونية', icon: '💻' },
    { id: 'شكوى عامة', icon: '📝' },
    { id: 'إساءة', icon: '⚠️' },
    { id: 'فساد', icon: '🚫' },
    { id: 'مخالفة', icon: '📋' },
    { id: 'أخرى', icon: '📌' },
  ];

  const handleSubmit = () => {
    if (!complaintType || !title || !description) {
      Alert.alert('خطأ', 'يرجى تعبئة جميع الحقول');
      return;
    }
    Alert.alert('تم إرسال الشكوى!', 'سيتم التواصل معك قريباً');
    router.replace('/home');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.replace('/home')}>
          <Text style={styles.backBtn}>→ رجوع</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>تقديم شكوى</Text>
      </View>

      <View style={styles.form}>

        {/* نوع الشكوى */}
        <Text style={styles.label}>نوع الشكوى *</Text>
        <View style={styles.typesGrid}>
          {complaintTypes.map(type => (
            <TouchableOpacity
              key={type.id}
              style={[styles.typeCard, complaintType === type.id && styles.typeCardActive]}
              onPress={() => setComplaintType(type.id)}
            >
              <Text style={styles.typeIcon}>{type.icon}</Text>
              <Text style={[styles.typeText, complaintType === type.id && styles.typeTextActive]}>
                {type.id}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* عنوان الشكوى */}
        <Text style={styles.label}>عنوان الشكوى *</Text>
        <TextInput
          style={styles.input}
          placeholder="أدخل عنواناً مختصراً"
          value={title}
          onChangeText={setTitle}
          textAlign="right"
        />

        {/* التفاصيل */}
        <Text style={styles.label}>تفاصيل الشكوى *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="اكتب تفاصيل الشكوى..."
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
          textAlign="right"
        />

        {/* زر الإرسال */}
        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
          <Text style={styles.submitText}>إرسال الشكوى</Text>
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
  },
  submitText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
});
