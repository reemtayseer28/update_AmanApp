import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { View, Text, TextInput, Pressable, StyleSheet, Alert, Platform, Image } from 'react-native';
import { useState, useEffect } from 'react';
import { API_URL } from '../../constants/api';


export default function LoginScreen() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const handleLogin = async () => {
    if (!username || !password) {
      setErrorMsg('يرجى إدخال اسم المستخدم وكلمة المرور');
      return;
    }
    setErrorMsg('');
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });


      const data = await response.json();

      if (response.ok) {
        await AsyncStorage.setItem('currentUser', JSON.stringify(data.user));
        if (data.token) {
          await AsyncStorage.setItem('userToken', data.token);
        }

        const type = data.user?.type;
        if (type === 'مشرف') {
          router.replace('/admin-dashboard' as any);
        } else if (type === 'ضابط') {
          router.replace('/officer-dashboard' as any);
        } else {
          router.push('/home');
        }
      } else {
        setErrorMsg(data.message || 'اسم المستخدم أو كلمة المرور غير صحيحة');
      }
    } catch (error) {
      setErrorMsg('تعذر الاتصال بالخادم. تأكد من تشغيل Laravel وعنوان الـ IP الصحيح');
    } finally {
      setLoading(false);
    }
  };



  return (
    <View style={styles.container}>
      <View style={styles.card}>

        <Image
          source={require('../../assets/images/logo.png')}
          style={{ width: 80, height: 80, marginBottom: 8 }}
          resizeMode="contain"
        />

        <Text style={styles.title}>مساعد الشرطة المجتمعية</Text>
        <Text style={styles.subtitle}>تسجيل الدخول إلى حسابك</Text>


        <Text style={styles.label}>اسم المستخدم</Text>
        <TextInput
          style={styles.input}
          placeholder="أدخل اسم المستخدم"
          value={username}
          onChangeText={setUsername}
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

        <Pressable
          style={[styles.loginBtn, loading && { opacity: 0.7 }]}
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.loginBtnText}>{loading ? 'جاري التحميل...' : 'تسجيل الدخول'}</Text>
        </Pressable>

        {errorMsg ? (
          <Text style={styles.errorText}>
            {errorMsg}
          </Text>
        ) : null}
        <Text style={styles.registerText}>
          ليس لديك حساب؟{' '}
          <Text style={styles.registerLink} onPress={() => router.push('/register')}>
            إنشاء حساب جديد
          </Text>
        </Text>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: '#f0f4f8',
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
  typeBtn: { flex: 1, padding: 10, borderRadius: 8, borderWidth: 1.5, borderColor: '#ddd', alignItems: 'center' },
  typeBtnActive: { backgroundColor: '#1a3a6e', borderColor: '#1a3a6e' },
  typeBtnText: { fontSize: 14, color: '#555' },
  typeBtnTextActive: { color: 'white', fontWeight: 'bold' },
  input: {
    width: '100%', borderWidth: 1.5, borderColor: '#ddd',
    borderRadius: 8, padding: 11, fontSize: 14, marginBottom: 14, color: '#333',
  },
  errorText: {
    color: 'red',
    marginBottom: 10,
    textAlign: 'center',
    fontSize: 14,
  },
  loginBtn: {
    width: '100%', backgroundColor: '#1a3a6e',
    padding: 14, borderRadius: 8, alignItems: 'center', marginBottom: 14,
  },
  loginBtnText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  registerText: { fontSize: 13, color: '#555' },
  registerLink: { color: '#1a3a6e', fontWeight: 'bold' },
});
