import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, Platform, Image } from 'react-native';
import { useState } from 'react';
import { API_URL } from '../../constants/api';


export default function RegisterScreen() {
  const router = useRouter();
  const [userType, setUserType] = useState('مواطن');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleRegister = async () => {
    if (!username || !fullName || !email || !password || !confirmPassword) {
      setErrorMsg('يرجى تعبئة جميع الحقول');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('كلمة المرور غير متطابقة');
      return;
    }
    setErrorMsg('');
    try {
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          name: fullName,
          username,
          email,
          phone,
          password,
          password_confirmation: confirmPassword
        }),
      });


      const data = await response.json();
      if (response.ok) {
        await AsyncStorage.setItem('currentUser', JSON.stringify(data.user));
        await AsyncStorage.setItem('userToken', data.token);

        setSuccessMsg('✅ تم إنشاء حسابك بنجاح! جارٍ التحويل...');

        setTimeout(() => {
          const type = data.user?.type;
          if (type === 'مشرف') {
            router.replace('/admin-dashboard' as any);
          } else if (type === 'ضابط') {
            router.replace('/officer-dashboard' as any);
          } else {
            router.replace('/home');
          }
        }, 2000); // 2 second delay so user sees the message

      } else {
        const msg = data?.message || data?.errors
          ? Object.values(data.errors || {}).flat().join('\n')
          : 'حدث خطأ غير متوقع';
        setErrorMsg(msg);
      }
    } catch (error) {
      setErrorMsg('فشل الاتصال بالخادم');  // ← replaces Alert
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>

        {/* ✅ اللوغو الحقيقي */}
        <Image
          source={require('../../assets/images/logo.png')}
          style={{ width: 80, height: 80, marginBottom: 8 }}
          resizeMode="contain"
        />

        <Text style={styles.title}>إنشاء حساب جديد</Text>
        <Text style={styles.subtitle}>أهلاً بك في تطبيق الأمان الذكي</Text>


        <Text style={styles.label}>اسم المستخدم (Username)</Text>
        <TextInput
          style={styles.input}
          placeholder="أدخل اسم المستخدم"
          value={username}
          onChangeText={setUsername}
          textAlign="right"
        />

        <Text style={styles.label}>الاسم الكامل</Text>
        <TextInput
          style={styles.input}
          placeholder="أدخل اسمك الكامل"
          value={fullName}
          onChangeText={setFullName}
          textAlign="right"
        />

        <Text style={styles.label}>رقم الهاتف</Text>
        <TextInput
          style={styles.input}
          placeholder="أدخل رقم هاتفك"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          textAlign="right"
        />

        <Text style={styles.label}>البريد الإلكتروني</Text>
        <TextInput
          style={styles.input}
          placeholder="أدخل بريدك الإلكتروني"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          textAlign="right"
        />

        <Text style={styles.label}>كلمة المرور</Text>
        <TextInput
          style={styles.input}
          placeholder="أدخل كلمة المرور"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          textAlign="right"
        />

        <Text style={styles.label}>تأكيد كلمة المرور</Text>
        <TextInput
          style={styles.input}
          placeholder="أعد إدخال كلمة المرور"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
          textAlign="right"
        />
        {successMsg ? (
          <View style={styles.successBox}>
            <Text style={styles.successText}>{successMsg}</Text>
          </View>
        ) : null}

        {errorMsg ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}
        <TouchableOpacity style={styles.registerBtn} onPress={handleRegister}>
          <Text style={styles.registerBtnText}>إنشاء حساب</Text>
        </TouchableOpacity>

        <Text style={styles.loginText}>
          لديك حساب؟{' '}
          <Text style={styles.loginLink} onPress={() => router.back()}>تسجيل الدخول</Text>
        </Text>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1, backgroundColor: '#f0f4f8',
    justifyContent: 'center', alignItems: 'center', padding: 20,
  },
  card: {
    backgroundColor: 'white', borderRadius: 16, padding: 28,
    width: '100%', maxWidth: 400, alignItems: 'center',
    ...Platform.select({
      web: { boxShadow: '0px 4px 10px rgba(0,0,0,0.1)' },
      default: { shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 },
    }),
  },
  title: { fontSize: 18, fontWeight: 'bold', color: '#1a3a6e', marginBottom: 4 },
  subtitle: { fontSize: 13, color: '#888', marginBottom: 20 },
  label: { alignSelf: 'flex-end', fontSize: 13, color: '#444', marginBottom: 6 },
  typeTabs: { flexDirection: 'row', gap: 8, marginBottom: 16, width: '100%' },
  typeBtn: {
    flex: 1, padding: 10, borderRadius: 8,
    borderWidth: 1.5, borderColor: '#ddd', alignItems: 'center',
  },
  typeBtnActive: { backgroundColor: '#1a3a6e', borderColor: '#1a3a6e' },
  typeBtnText: { fontSize: 14, color: '#555' },
  typeBtnTextActive: { color: 'white', fontWeight: 'bold' },
  input: {
    width: '100%', borderWidth: 1.5, borderColor: '#ddd',
    borderRadius: 8, padding: 11, fontSize: 14,
    marginBottom: 14, color: '#333',
  },
  errorBox: {
    width: '100%',
    backgroundColor: '#fee2e2',
    borderColor: '#f87171',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  successBox: {
    width: '100%',
    backgroundColor: '#dcfce7',
    borderColor: '#4ade80',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  successText: {
    color: '#15803d',
    fontSize: 13,
    textAlign: 'right',
    fontWeight: 'bold',
  },
  errorText: {
    color: '#b91c1c',
    fontSize: 13,
    textAlign: 'right',
  },
  registerBtn: {
    width: '100%', backgroundColor: '#1a3a6e',
    padding: 14, borderRadius: 8, alignItems: 'center', marginBottom: 14,
  },
  registerBtnText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  loginText: { fontSize: 13, color: '#555' },
  loginLink: { color: '#1a3a6e', fontWeight: 'bold' },
});