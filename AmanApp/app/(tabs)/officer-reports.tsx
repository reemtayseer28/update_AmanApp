import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../../constants/api';
import AppHeader from '@/components/AppHeader';
import { useRouter } from 'expo-router';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    View, Text, TouchableOpacity, StyleSheet, ScrollView,
    SafeAreaView, StatusBar, Modal, TextInput, Alert, ActivityIndicator
} from 'react-native';

const STATUSES = ['الكل', 'عاجلة', 'قيد المراجعة', 'قيد المعالجة', 'تم الحل', 'مغلق', 'مرفوض', 'ناقص معلومات'];

const STATUS_COLORS: any = {
    'قيد المراجعة': '#e67e22',
    'قيد المعالجة': '#2980b9',
    'تم الحل': '#27ae60',
    'مغلق': '#7f8c8d',
    'مرفوض': '#e74c3c',
    'ناقص معلومات': '#8e44ad',
    'تم التحويل': '#1a5276',
};

export default function OfficerReports() {
    const router = useRouter();
    const [reports, setReports] = useState<any[]>([]);
    const [filtered, setFiltered] = useState<any[]>([]);
    const [activeFilter, setActiveFilter] = useState('الكل');
    const [loading, setLoading] = useState(true);
    const { filter } = useLocalSearchParams();
    // Modal تحديث الحالة
    const [statusModal, setStatusModal] = useState(false);
    const [selectedReport, setSelectedReport] = useState<any>(null);
    const [newStatus, setNewStatus] = useState('');

    // Modal الرد
    const [replyModal, setReplyModal] = useState(false);
    const [replyText, setReplyText] = useState('');

    useEffect(() => {
        fetchReports();
    }, []);
    useEffect(() => {
        if (filter === 'urgent') {
            setActiveFilter('عاجلة');
            setFiltered(reports.filter((r: any) => r.priority === 'مرتفعة'));
        }
    }, [reports]);

    const fetchReports = async () => {
        try {
            const token = await AsyncStorage.getItem('userToken');
            const res = await fetch(`${API_URL}/officer/reports`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok) {
                setReports(data.reports);
                setFiltered(data.reports);
            }
        } catch (e) {
            Alert.alert('خطأ', 'تعذر تحميل البلاغات');
        } finally {
            setLoading(false);
        }
    };

    const filterReports = (status: string) => {
        setActiveFilter(status);
        if (status === 'الكل') {
            setFiltered(reports);
        } else if (status === 'عاجلة') {
            setFiltered(reports.filter(r => r.priority === 'مرتفعة'));
        } else {
            setFiltered(reports.filter(r => r.status === status));
        }
    };

    const openStatusModal = (report: any) => {
        setSelectedReport(report);
        setNewStatus(report.status);
        setStatusModal(true);
    };

    const openReplyModal = (report: any) => {
        setSelectedReport(report);
        setReplyText(report.reply || '');
        setReplyModal(true);
    };

    const handleUpdateStatus = async () => {
        try {
            const token = await AsyncStorage.getItem('userToken');
            const res = await fetch(`${API_URL}/reports/${selectedReport.id}/status`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ status: newStatus }),
            });
            const data = await res.json();
            if (res.ok) {
                Alert.alert('✅', 'تم تحديث الحالة');
                setStatusModal(false);
                fetchReports();
            } else {
                Alert.alert('خطأ', data.message || 'فشل التحديث');
            }
        } catch (e) {
            Alert.alert('خطأ', 'تعذر الاتصال بالسيرفر');
        }
    };

    const handleReply = async () => {
        if (!replyText.trim()) return Alert.alert('تنبيه', 'اكتب ردًا أولاً');
        try {
            const token = await AsyncStorage.getItem('userToken');
            const res = await fetch(`${API_URL}/reports/${selectedReport.id}/reply`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ reply: replyText }),
            });
            const data = await res.json();
            if (res.ok) {
                Alert.alert('✅', 'تم إرسال الرد');
                setReplyModal(false);
                fetchReports();
            } else {
                Alert.alert('خطأ', data.message || 'فشل إرسال الرد');
            }
        } catch (e) {
            Alert.alert('خطأ', 'تعذر الاتصال بالسيرفر');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#1a5276" />

            <AppHeader title="بلاغاتي المسندة" showBack backRoute="/officer-dashboard" />

            {/* فلترة */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
                {STATUSES.map(s => (
                    <TouchableOpacity
                        key={s}
                        style={[styles.filterBtn, activeFilter === s && styles.filterBtnActive]}
                        onPress={() => filterReports(s)}
                    >
                        <Text style={[styles.filterText, activeFilter === s && styles.filterTextActive]}>{s}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* البلاغات */}
            {loading ? (
                <ActivityIndicator size="large" color="#1a5276" style={{ marginTop: 40 }} />
            ) : filtered.length === 0 ? (
                <Text style={styles.empty}>لا توجد بلاغات</Text>
            ) : (
                <ScrollView contentContainerStyle={styles.list}>
                    {filtered.map(report => (
                        <View key={report.id} style={styles.card}>
                            {/* رأس الكارد */}
                            <View style={styles.cardHeader}>
                                <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[report.status] || '#999' }]}>
                                    <Text style={styles.statusText}>{report.status}</Text>
                                </View>
                                <Text style={styles.cardId}>#{report.id}</Text>
                            </View>

                            <Text style={styles.cardTitle}>{report.title}</Text>
                            <Text style={styles.cardDesc} numberOfLines={2}>{report.description}</Text>

                            <View style={styles.cardMeta}>
                                <Text style={styles.metaText}>📍 {report.location}</Text>
                                <Text style={styles.metaText}>⚡ {report.priority}</Text>
                            </View>

                            {report.reply && (
                                <View style={styles.replyBox}>
                                    <Text style={styles.replyLabel}>الرد:</Text>
                                    <Text style={styles.replyText}>{report.reply}</Text>
                                </View>
                            )}

                            {/* أزرار */}
                            <View style={styles.cardActions}>
                                <TouchableOpacity
                                    style={[styles.actionBtn, { backgroundColor: '#2980b9' }]}
                                    onPress={() => openStatusModal(report)}
                                >
                                    <Text style={styles.actionBtnText}>تحديث الحالة</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.actionBtn, { backgroundColor: '#8e44ad' }]}
                                    onPress={() => openReplyModal(report)}
                                >
                                    <Text style={styles.actionBtnText}>الرد</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))}
                </ScrollView>
            )}

            {/* Modal تحديث الحالة */}
            <Modal visible={statusModal} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalBox}>
                        <Text style={styles.modalTitle}>تحديث حالة البلاغ #{selectedReport?.id}</Text>
                        {STATUSES.filter(s => s !== 'الكل').map(s => (
                            <TouchableOpacity
                                key={s}
                                style={[styles.statusOption, newStatus === s && styles.statusOptionActive]}
                                onPress={() => setNewStatus(s)}
                            >
                                <Text style={[styles.statusOptionText, newStatus === s && { color: '#fff' }]}>{s}</Text>
                            </TouchableOpacity>
                        ))}
                        <View style={styles.modalActions}>
                            <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setStatusModal(false)}>
                                <Text style={styles.modalCancelText}>إلغاء</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.modalConfirmBtn} onPress={handleUpdateStatus}>
                                <Text style={styles.modalConfirmText}>حفظ</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Modal الرد */}
            <Modal visible={replyModal} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalBox}>
                        <Text style={styles.modalTitle}>الرد على البلاغ #{selectedReport?.id}</Text>
                        <TextInput
                            style={styles.replyInput}
                            placeholder="اكتب ردك هنا..."
                            value={replyText}
                            onChangeText={setReplyText}
                            multiline
                            numberOfLines={4}
                            textAlign="right"
                        />
                        <View style={styles.modalActions}>
                            <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setReplyModal(false)}>
                                <Text style={styles.modalCancelText}>إلغاء</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.modalConfirmBtn} onPress={handleReply}>
                                <Text style={styles.modalConfirmText}>إرسال</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F7F9FC' },
    header: {
        backgroundColor: '#1a5276', paddingHorizontal: 20,
        paddingTop: 50, paddingBottom: 20,
        flexDirection: 'row-reverse', alignItems: 'center',
        justifyContent: 'space-between',
    },
    headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    backBtn: { color: '#d6eaf8', fontSize: 14 },
    filterRow: { paddingHorizontal: 12, paddingVertical: 10, maxHeight: 55 },
    filterBtn: {
        paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
        backgroundColor: '#e8edf6', marginRight: 8,
    },
    filterBtnActive: { backgroundColor: '#1a5276' },
    filterText: { fontSize: 13, color: '#555' },
    filterTextActive: { color: '#fff', fontWeight: 'bold' },
    list: { padding: 16, gap: 14 },
    empty: { textAlign: 'center', marginTop: 60, color: '#999', fontSize: 16 },
    card: {
        backgroundColor: '#fff', borderRadius: 16, padding: 16,
        shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
    },
    cardHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', marginBottom: 8 },
    cardId: { color: '#999', fontSize: 13 },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
    statusText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
    cardTitle: { fontSize: 15, fontWeight: 'bold', color: '#2c3e50', textAlign: 'right', marginBottom: 4 },
    cardDesc: { fontSize: 13, color: '#666', textAlign: 'right', marginBottom: 8 },
    cardMeta: { flexDirection: 'row-reverse', gap: 12, marginBottom: 8 },
    metaText: { fontSize: 12, color: '#888' },
    replyBox: { backgroundColor: '#f0f4ff', borderRadius: 8, padding: 10, marginBottom: 10 },
    replyLabel: { fontSize: 12, color: '#1a5276', fontWeight: 'bold', textAlign: 'right' },
    replyText: { fontSize: 13, color: '#333', textAlign: 'right', marginTop: 4 },
    cardActions: { flexDirection: 'row-reverse', gap: 10 },
    actionBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
    actionBtnText: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalBox: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
    modalTitle: { fontSize: 16, fontWeight: 'bold', color: '#1a5276', textAlign: 'right', marginBottom: 16 },
    statusOption: {
        paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10,
        backgroundColor: '#f0f4ff', marginBottom: 8, alignItems: 'flex-end',
    },
    statusOptionActive: { backgroundColor: '#1a5276' },
    statusOptionText: { fontSize: 14, color: '#333' },
    replyInput: {
        borderWidth: 1, borderColor: '#ddd', borderRadius: 12,
        padding: 12, fontSize: 14, minHeight: 100, textAlignVertical: 'top',
        marginBottom: 16,
    },
    modalActions: { flexDirection: 'row-reverse', gap: 10, marginTop: 16 },
    modalCancelBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, backgroundColor: '#eee', alignItems: 'center' },
    modalCancelText: { color: '#555', fontWeight: 'bold' },
    modalConfirmBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, backgroundColor: '#1a5276', alignItems: 'center' },
    modalConfirmText: { color: '#fff', fontWeight: 'bold' },
});