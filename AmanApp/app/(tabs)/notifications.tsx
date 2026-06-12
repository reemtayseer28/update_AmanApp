import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../../constants/api';

import AppHeader from '@/components/AppHeader';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    View, Text, TouchableOpacity, StyleSheet,
    ScrollView, SafeAreaView, StatusBar, ActivityIndicator
} from 'react-native';

export default function Notifications() {
    const router = useRouter();
    const [notifications, setNotifications] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [userType, setUserType] = useState('');

    useEffect(() => {
        AsyncStorage.getItem('currentUser').then(data => {
            if (data) setUserType(JSON.parse(data).type);
        });
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            const token = await AsyncStorage.getItem('userToken');
            const res = await fetch(`${API_URL}/notifications`, {

                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok) setNotifications(data.notifications);
        } catch (e) { }
        finally { setLoading(false); }
    };

    const markAllAsRead = async () => {
        try {
            const token = await AsyncStorage.getItem('userToken');
            await fetch(`${API_URL}/notifications/read-all`, {

                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            fetchNotifications();
        } catch (e) { }
    };

    const markAsRead = async (id: number) => {
        try {
            const token = await AsyncStorage.getItem('userToken');
            await fetch(`${API_URL}/notifications/${id}/read`, {

                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            fetchNotifications();
        } catch (e) { }
    };

    const unreadCount = notifications.filter(n => !n.is_read).length;

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#1a5276" />

            <AppHeader
                title={`الإشعارات ${unreadCount > 0 ? `(${unreadCount})` : ''}`}
                showBack
                backRoute={userType === 'مشرف' ? '/admin-dashboard' : userType === 'ضابط' ? '/officer-dashboard' : '/home'}
            />

            {unreadCount > 0 && (
                <TouchableOpacity style={styles.readAllBtn} onPress={markAllAsRead}>
                    <Text style={styles.readAllText}>تعليم الكل كمقروء ✓</Text>
                </TouchableOpacity>
            )}

            {loading ? (
                <ActivityIndicator size="large" color="#1a5276" style={{ marginTop: 40 }} />
            ) : notifications.length === 0 ? (
                <Text style={styles.empty}>لا توجد إشعارات</Text>
            ) : (
                <ScrollView contentContainerStyle={styles.list}>
                    {notifications.map(n => (
                        <TouchableOpacity
                            key={n.id}
                            style={[styles.card, !n.is_read && styles.cardUnread]}
                            onPress={() => markAsRead(n.id)}
                        >
                            <View style={styles.cardHeader}>
                                <Text style={styles.cardTime}>
                                    {new Date(n.created_at).toLocaleDateString('ar')}
                                </Text>
                                {!n.is_read && <View style={styles.unreadDot} />}
                            </View>
                            <Text style={styles.cardTitle}>{n.title}</Text>
                            <Text style={styles.cardBody}>{n.body}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F7F9FC' },
    readAllBtn: {
        margin: 16, padding: 12, backgroundColor: '#e8f4fd',
        borderRadius: 10, alignItems: 'center',
    },
    readAllText: { color: '#1a5276', fontWeight: 'bold', fontSize: 14 },
    list: { padding: 16, gap: 12 },
    empty: { textAlign: 'center', marginTop: 60, color: '#999', fontSize: 16 },
    card: {
        backgroundColor: '#fff', borderRadius: 14, padding: 16,
        shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
    },
    cardUnread: { borderRightWidth: 4, borderRightColor: '#1a5276' },
    cardHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', marginBottom: 6 },
    unreadDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#1a5276' },
    cardTime: { fontSize: 12, color: '#999' },
    cardTitle: { fontSize: 15, fontWeight: 'bold', color: '#2c3e50', textAlign: 'right', marginBottom: 4 },
    cardBody: { fontSize: 13, color: '#666', textAlign: 'right' },
});