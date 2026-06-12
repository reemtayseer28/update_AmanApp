import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../constants/api';

import { useRouter } from 'expo-router';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, Platform } from 'react-native';
import { useState, useEffect } from 'react';

const rankOptions = ['رقيب', 'رقيب أول', 'ملازم', 'ملازم أول', 'نقيب', 'رائد', 'مقدم', 'عقيد', 'عميد', 'لواء'];

export default function ProfileScreen() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [rank, setRank] = useState('');
    const [loading, setLoading] = useState(false);
    const [editMode, setEditMode] = useState(false);

    useEffect(() => { loadProfile(); }, []);

    const loadProfile = async () => {
        try {
            const token = await AsyncStorage.getItem('userToken');
            const response = await fetch(`${API_URL}/profile`, {

                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (response.ok) {
                const u = data.user;
                setUser(u);
                setName(u.name || '');
                setPhone(u.phone || '');
                setAddress(u.address || '');
                setRank(u.rank || '');
                await AsyncStorage.setItem('currentUser', JSON.stringify(u));
            }
        } catch (e) {
            Alert.alert('خطأ', 'فشل تحميل البيانات');
        }
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            const token = await AsyncStorage.getItem('userToken');
            const response = await fetch(`${API_URL}/profile`, {

                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ name, phone, address, rank }),
            });
            const data = await response.json();
            if (response.ok) {
                await AsyncStorage.setItem('currentUser', JSON.stringify(data.user));
                setUser(data.user);
                setEditMode(false);
                Alert.alert('✅', 'تم تحديث البيانات بنجاح');
            } else {
                Alert.alert('خطأ', data.message || 'فشل التحديث');
            }
        } catch (e) {
            Alert.alert('خطأ', 'فشل الاتصال');
        } finally {
            setLoading(false);
        }
    };

    const handleBack = () => {
        if (!user) return router.replace('/');
        if (user.type === 'مشرف') router.replace('/admin-dashboard' as any);
        else if (user.type === 'ضابط') router.replace('/officer-dashboard' as any);
        else router.replace('/home');
    };

    const typeColors: any = {
        'مواطن': { color: '#1a3a6e', bg: '#e8edf6', icon: '👤' },
        'ضابط': { color: '#1a5276', bg: '#d6eaf8', icon: '👮' },
        'مشرف': { color: '#6c3483', bg: '#f4ebf7', icon: '🛡️' },
    };
    const tc = typeColors[user?.type] || typeColors['مواطن'];

    return (
        <ScrollView contentContainerStyle={styles.container}>

            {/* Header */}
            <View style={[styles.header, { backgroundColor: tc.color }]}>
                <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
                    <Text style={styles.backText}>→ رجوع</Text>
                </TouchableOpacity>
                <View style={styles.avatarCircle}>
                    <Text style={styles.avatarIcon}>{tc.icon}</Text>
                </View>
                <Text style={styles.headerName}>{user?.name}</Text>
                <View style={[styles.typeBadge, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                    <Text style={styles.typeBadgeText}>{user?.type}</Text>
                </View>
                {user?.type === 'ضابط' && user?.rank && (
                    <Text style={styles.rankText}>🎖️ {user.rank}</Text>
                )}
            </View>

            <View style={styles.card}>

                {/* معلومات ثابتة */}
                <View style={styles.infoSection}>
                    <Text style={styles.sectionTitle}>المعلومات الأساسية</Text>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoValue}>{user?.username}</Text>
                        <Text style={styles.infoLabel}>اسم المستخدم 👤</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoValue}>{user?.email}</Text>
                        <Text style={styles.infoLabel}>البريد الإلكتروني 📧</Text>
                    </View>
                </View>

                <View style={styles.divider} />

                {/* معلومات قابلة للتعديل */}
                <Text style={styles.sectionTitle}>المعلومات الشخصية</Text>

                <Text style={styles.label}>الاسم الكامل</Text>
                <TextInput
                    style={[styles.input, !editMode && styles.inputDisabled]}
                    value={name}
                    onChangeText={setName}
                    editable={editMode}
                    textAlign="right"
                    placeholder="الاسم الكامل"
                />

                <Text style={styles.label}>رقم الهاتف</Text>
                <TextInput
                    style={[styles.input, !editMode && styles.inputDisabled]}
                    value={phone}
                    onChangeText={setPhone}
                    editable={editMode}
                    textAlign="right"
                    keyboardType="phone-pad"
                    placeholder="رقم الهاتف"
                />

                <Text style={styles.label}>العنوان</Text>
                <TextInput
                    style={[styles.input, !editMode && styles.inputDisabled]}
                    value={address}
                    onChangeText={setAddress}
                    editable={editMode}
                    textAlign="right"
                    placeholder="العنوان"
                />

                {/* الرتبة للضابط فقط */}
                {user?.type === 'ضابط' && (
                    <>
                        <Text style={styles.label}>الرتبة 🎖️</Text>
                        {editMode ? (
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
                                <View style={{ flexDirection: 'row', gap: 8 }}>
                                    {rankOptions.map(r => (
                                        <TouchableOpacity
                                            key={r}
                                            style={[styles.rankBtn, rank === r && { backgroundColor: '#1a5276', borderColor: '#1a5276' }]}
                                            onPress={() => setRank(r)}
                                        >
                                            <Text style={[styles.rankBtnText, rank === r && { color: 'white' }]}>{r}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </ScrollView>
                        ) : (
                            <TextInput
                                style={[styles.input, styles.inputDisabled]}
                                value={rank || 'غير محدد'}
                                editable={false}
                                textAlign="right"
                            />
                        )}
                    </>
                )}

                {/* أزرار */}
                {!editMode ? (
                    <TouchableOpacity
                        style={[styles.btn, { backgroundColor: tc.color }]}
                        onPress={() => setEditMode(true)}
                    >
                        <Text style={styles.btnText}>✏️ تعديل المعلومات</Text>
                    </TouchableOpacity>
                ) : (
                    <>
                        <TouchableOpacity
                            style={[styles.btn, { backgroundColor: '#27ae60' }]}
                            onPress={handleSave}
                            disabled={loading}
                        >
                            <Text style={styles.btnText}>{loading ? 'جاري الحفظ...' : '💾 حفظ التغييرات'}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.btn, { backgroundColor: '#aaa', marginTop: 8 }]}
                            onPress={() => { setEditMode(false); loadProfile(); }}
                        >
                            <Text style={styles.btnText}>إلغاء</Text>
                        </TouchableOpacity>
                    </>
                )}

            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flexGrow: 1, backgroundColor: '#f0f4f8', paddingBottom: 40 },
    header: {
        paddingTop: Platform.OS === 'android' ? 50 : 30,
        paddingBottom: 30, alignItems: 'center',
        borderBottomLeftRadius: 30, borderBottomRightRadius: 30,
    },
    backBtn: { position: 'absolute', top: Platform.OS === 'android' ? 50 : 30, right: 20 },
    backText: { color: 'white', fontSize: 15 },
    avatarCircle: {
        width: 80, height: 80, borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignItems: 'center', justifyContent: 'center',
        marginBottom: 10, borderWidth: 3, borderColor: 'rgba(255,255,255,0.4)',
    },
    avatarIcon: { fontSize: 40 },
    headerName: { color: 'white', fontSize: 20, fontWeight: 'bold', marginBottom: 6 },
    typeBadge: { paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20, marginBottom: 6 },
    typeBadgeText: { color: 'white', fontWeight: 'bold', fontSize: 13 },
    rankText: { color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 2 },
    card: {
        backgroundColor: 'white', margin: 16, borderRadius: 16, padding: 20,
        shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 10, elevation: 4,
    },
    sectionTitle: { fontSize: 15, fontWeight: 'bold', color: '#1a3a6e', textAlign: 'right', marginBottom: 12 },
    infoSection: { marginBottom: 8 },
    infoRow: {
        flexDirection: 'row-reverse', justifyContent: 'space-between',
        alignItems: 'center', paddingVertical: 10,
        borderBottomWidth: 1, borderBottomColor: '#f0f0f0',
    },
    infoLabel: { fontSize: 13, color: '#888' },
    infoValue: { fontSize: 14, color: '#333', fontWeight: '500', textAlign: 'right' },
    divider: { height: 1, backgroundColor: '#f0f0f0', marginVertical: 16 },
    label: { fontSize: 13, color: '#444', textAlign: 'right', marginBottom: 6 },
    input: {
        borderWidth: 1.5, borderColor: '#ddd', borderRadius: 8,
        padding: 11, fontSize: 14, marginBottom: 14, color: '#333',
    },
    inputDisabled: { backgroundColor: '#f9f9f9', color: '#888', borderColor: '#eee' },
    rankBtn: {
        paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8,
        borderWidth: 1.5, borderColor: '#ddd', backgroundColor: 'white',
    },
    rankBtnText: { fontSize: 12, color: '#555', fontWeight: 'bold' },
    btn: { borderRadius: 10, padding: 14, alignItems: 'center' },
    btnText: { color: 'white', fontWeight: 'bold', fontSize: 15 },
});