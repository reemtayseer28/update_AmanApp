import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, TextInput, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../../constants/api';

import AppHeader from '@/components/AppHeader';
const statusConfig: any = {
  'قيد المراجعة': { color: '#e67e22', bg: '#fdf2e9', icon: '🟠' },
  'قيد المعالجة': { color: '#2980b9', bg: '#ebf5fb', icon: '🔵' },
  'تم الحل': { color: '#27ae60', bg: '#e9f7ef', icon: '🟢' },
  'مغلق': { color: '#27ae60', bg: '#e9f7ef', icon: '🟢' },
  'مرفوض': { color: '#e74c3c', bg: '#fdedec', icon: '🔴' },
  'ناقص معلومات': { color: '#e74c3c', bg: '#fdedec', icon: '🔴' },
  'بانتظار ردك': { color: '#8e44ad', bg: '#f4ebf7', icon: '🟣' },
  'تم التحويل': { color: '#1a3a6e', bg: '#e8edf6', icon: '🔵' },
};

const statusOptions = ['قيد المراجعة', 'قيد المعالجة', 'تم التحويل', 'تم الحل', 'مغلق', 'مرفوض', 'ناقص معلومات'];

const progressSteps = ['تم الاستلام', 'قيد المراجعة', 'تم التحويل', 'تم الحل'];

const getProgressIndex = (status: string) => {
  if (status === 'قيد المراجعة') return 1;
  if (status === 'قيد المعالجة' || status === 'تم التحويل') return 2;
  if (status === 'تم الحل' || status === 'مغلق') return 3;
  return 0;
};

const typeIcons: any = {
  'سرقة': '🔓', 'حادث مروري': '🚗', 'حريق': '🔥',
  'إزعاج': '📢', 'جرائم إلكترونية': '💻', 'أخرى': '📌',
};

export default function TrackScreen() {
  const router = useRouter();
  const [reports, setReports] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [userType, setUserType] = useState('');
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('الكل');
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [rating, setRating] = useState(0);
  const [token, setToken] = useState('');

  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [actionReport, setActionReport] = useState<any>(null);
  const [replyText, setReplyText] = useState('');
  const [updating, setUpdating] = useState(false);
  const [officers, setOfficers] = useState<any[]>([]);

  const filters = ['الكل', 'بلاغاتي', 'قيد المراجعة', 'قيد المعالجة', 'تم الحل', 'مرفوض'];

  useEffect(() => { loadUser(); }, []);

  useEffect(() => {
    let result = reports;
    if (search) result = result.filter(r => r.id.includes(search) || r.title.includes(search));
    if (activeFilter !== 'الكل') result = result.filter(r => r.status === activeFilter);
    setFiltered(result);
  }, [search, activeFilter, reports]);

  const loadUser = async () => {
    const userData = await AsyncStorage.getItem('currentUser');
    const t = await AsyncStorage.getItem('userToken');
    if (userData && t) {
      const user = JSON.parse(userData);
      setUserType(user.type);
      setToken(t);
      fetchReports(user.type, t);
    }
  };

  const fetchReports = async (type: string, t: string) => {
    try {
      const url = type === 'مشرف' || type === 'ضابط'
        ? `${API_URL}/reports/all`
        : `${API_URL}/reports`;


      const response = await fetch(url, { headers: { 'Authorization': `Bearer ${t}` } });
      const data = await response.json();

      if (response.ok) {
        const formatted = data.reports.map((r: any) => ({
          id: 'RPT' + r.id.toString().padStart(6, '0'),
          rawId: r.id,
          title: r.title,
          type: r.type,
          status: r.status || 'قيد المراجعة',
          date: new Date(r.created_at).toLocaleDateString('ar-EG'),
          updatedAt: new Date(r.updated_at).toLocaleDateString('ar-EG'),
          description: r.description,
          location: r.location,
          priority: r.priority,
          reply: r.reply,
          extra_data: r.extra_data,
          officer_id: r.officer_id,
        }));
        setReports(formatted);
        setFiltered(formatted);
      }
    } catch (e) {
      Alert.alert('خطأ', 'فشل الاتصال بالخادم');
    }
  };

  const fetchOfficers = async () => {
    try {
      const response = await fetch(`${API_URL}/admin/users`, {

        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) {
        setOfficers(data.users.filter((u: any) => u.type === 'ضابط'));
      }
    } catch (e) { }
  };

  const handleUpdateStatus = async (newStatus: string) => {
    console.log('FUNCTION RUNNING');
    console.log(newStatus);
    if (!actionReport) return;

    setUpdating(true);

    try {

      const response = await fetch(
        `${API_URL}/reports/${actionReport.rawId}/status`,

        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const data = await response.json();

      console.log(data);
      console.log(response.status);

      if (response.ok) {
        setShowStatusModal(false);
        alert(`تم تحديث الحالة إلى: ${newStatus}`);

        setTimeout(() => {
          fetchReports(userType, token);
        }, 1000);


      } else {

        alert(data.message || 'فشل تحديث الحالة');

      }

    } catch (e) {

      console.log(e);

      alert('فشل الاتصال');

    } finally {

      setUpdating(false);

    }
  };
  const handleSendReply = async () => {
    if (!actionReport || !replyText.trim()) return;
    setUpdating(true);
    try {
      const response = await fetch(`${API_URL}/reports/${actionReport.rawId}/reply`, {

        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ reply: replyText }),
      });
      if (response.ok) {
        Alert.alert('✅', 'تم إرسال الرد بنجاح');
        setShowReplyModal(false);
        setReplyText('');
        fetchReports(userType, token);
      } else {
        Alert.alert('خطأ', 'فشل إرسال الرد');
      }
    } catch (e) {
      Alert.alert('خطأ', 'فشل الاتصال');
    } finally {
      setUpdating(false);
    }
  };

  const handleAssignOfficer = async (officerId: number) => {
    try {
      const response = await fetch(`${API_URL}/reports/${actionReport.rawId}/assign`, {

        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ officer_id: officerId }),
      });
      if (response.ok) {
        Alert.alert('✅', 'تم تعيين الضابط بنجاح');
        setShowAssignModal(false);
        fetchReports(userType, token);
      } else {
        Alert.alert('خطأ', 'فشل التعيين');
      }
    } catch (e) {
      Alert.alert('خطأ', 'فشل الاتصال');
    }
  };

  const stats = {
    total: reports.length,
    pending: reports.filter(r => r.status === 'قيد المراجعة' || r.status === 'قيد المعالجة').length,
    done: reports.filter(r => r.status === 'تم الحل' || r.status === 'مغلق').length,
    urgent: reports.filter(r => r.priority === 'مرتفعة').length,
  };

  return (
    <View style={styles.container}>

      {/* Header */}
      <AppHeader
        title={userType === 'مشرف' ? 'إدارة البلاغات' : userType === 'ضابط' ? 'البلاغات الواردة' : 'متابعة بلاغاتي'}
        showBack
        backRoute={userType === 'مشرف' ? '/admin-dashboard' : '/home'}
      />

      <ScrollView style={styles.content}>

        {/* إحصائيات */}
        <View style={styles.statsRow}>
          <View style={[styles.statBox, { borderTopColor: '#1a3a6e' }]}>
            <Text style={styles.statNum}>{stats.total}</Text>
            <Text style={styles.statLbl}>إجمالي</Text>
          </View>
          <View style={[styles.statBox, { borderTopColor: '#e67e22' }]}>
            <Text style={styles.statNum}>{stats.pending}</Text>
            <Text style={styles.statLbl}>قيد المعالجة</Text>
          </View>
          <View style={[styles.statBox, { borderTopColor: '#27ae60' }]}>
            <Text style={styles.statNum}>{stats.done}</Text>
            <Text style={styles.statLbl}>مكتملة</Text>
          </View>
          <View style={[styles.statBox, { borderTopColor: '#e74c3c' }]}>
            <Text style={styles.statNum}>{stats.urgent}</Text>
            <Text style={styles.statLbl}>عاجلة</Text>
          </View>
        </View>

        {/* بحث */}
        <TextInput
          style={styles.searchInput}
          placeholder="🔍 ابحث برقم البلاغ أو العنوان..."
          value={search}
          onChangeText={setSearch}
          textAlign="right"
        />

        {/* فلاتر */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersRow}>
          {filters.map(f => (
            <TouchableOpacity
              key={f}
              style={[styles.filterBtn, activeFilter === f && styles.filterBtnActive]}
              onPress={() => setActiveFilter(f)}
            >
              <Text style={[styles.filterText, activeFilter === f && styles.filterTextActive]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {filtered.length === 0 && (
          <Text style={styles.emptyText}>لا توجد بلاغات</Text>
        )}

        {filtered.map(report => {
          const sc = statusConfig[report.status] || { color: '#e67e22', bg: '#fdf2e9', icon: '🟠' };
          const progressIdx = getProgressIndex(report.status);

          return (
            <View key={report.id} style={styles.card}>
              <View style={styles.cardTop}>
                <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
                  <Text style={[styles.statusText, { color: sc.color }]}>{sc.icon} {report.status}</Text>
                </View>
                <Text style={styles.cardTitle}>{typeIcons[report.type] || '📌'} {report.title}</Text>
              </View>

              <Text style={styles.cardInfo}>📍 {report.location}</Text>
              <Text style={styles.cardInfo}>📅 {report.date}</Text>
              <Text style={styles.cardId}>{report.id}</Text>
              <Text style={styles.cardInfo}>🕐 آخر تحديث: {report.updatedAt}</Text>

              {report.officer_id && (
                <Text style={styles.cardInfo}>👮 مسند لضابط</Text>
              )}

              {/* شريط التقدم */}
              <View style={styles.progressRow}>
                {progressSteps.map((step, i) => (
                  <View key={i} style={styles.progressStep}>
                    <View style={[styles.progressDot, i <= progressIdx && styles.progressDotActive]} />
                    <Text style={[styles.progressLabel, i <= progressIdx && styles.progressLabelActive]}>
                      {i <= progressIdx ? '✔' : '⏳'} {step}
                    </Text>
                  </View>
                ))}
              </View>

              {report.reply && (
                <View style={styles.replyBox}>
                  <Text style={styles.replyLabel}>💬 رد الشرطة:</Text>
                  <Text style={styles.replyText}>{report.reply}</Text>
                </View>
              )}

              {/* تقييم للمواطن */}
              {userType === 'مواطن' && (report.status === 'تم الحل' || report.status === 'مغلق') && (
                <View style={styles.ratingBox}>
                  <Text style={styles.ratingLabel}>⭐ قيّم سرعة الاستجابة:</Text>
                  <View style={styles.starsRow}>
                    {[1, 2, 3, 4, 5].map(star => (
                      <TouchableOpacity key={star} onPress={() => setRating(star)}>
                        <Text style={styles.star}>{star <= rating ? '⭐' : '☆'}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              {/* أزرار المشرف والضابط */}
              {(userType === 'مشرف' || userType === 'ضابط') && (
                <View style={styles.adminBtns}>
                  <TouchableOpacity
                    style={[styles.adminBtn, { backgroundColor: '#2980b9' }]}
                    onPress={() => { setActionReport(report); setShowStatusModal(true); }}
                  >
                    <Text style={styles.adminBtnText}>🔄 تحديث الحالة</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.adminBtn, { backgroundColor: '#8e44ad' }]}
                    onPress={() => { setActionReport(report); setReplyText(report.reply || ''); setShowReplyModal(true); }}
                  >
                    <Text style={styles.adminBtnText}>💬 رد</Text>
                  </TouchableOpacity>
                  {userType === 'مشرف' && (
                    <TouchableOpacity
                      style={[styles.adminBtn, { backgroundColor: '#27ae60' }]}
                      onPress={() => { setActionReport(report); fetchOfficers(); setShowAssignModal(true); }}
                    >
                      <Text style={styles.adminBtnText}>👮 تعيين</Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}

              <TouchableOpacity style={styles.detailsBtn} onPress={() => setSelectedReport(report)}>
                <Text style={styles.detailsBtnText}>عرض التفاصيل</Text>
              </TouchableOpacity>
            </View>
          );
        })}
      </ScrollView>

      {/* Modal تفاصيل */}
      <Modal visible={!!selectedReport} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView>
              <Text style={styles.modalTitle}>تفاصيل البلاغ</Text>
              {selectedReport && (
                <>
                  <Text style={styles.modalRow}>🔢 رقم البلاغ: {selectedReport.id}</Text>
                  <Text style={styles.modalRow}>📌 النوع: {selectedReport.type}</Text>
                  <Text style={styles.modalRow}>📝 العنوان: {selectedReport.title}</Text>
                  <Text style={styles.modalRow}>📄 الوصف: {selectedReport.description}</Text>
                  <Text style={styles.modalRow}>📍 الموقع: {selectedReport.location}</Text>
                  <Text style={styles.modalRow}>⚡ الأولوية: {selectedReport.priority}</Text>
                  <Text style={styles.modalRow}>🔄 الحالة: {selectedReport.status}</Text>
                  <Text style={styles.modalRow}>📅 تاريخ الإنشاء: {selectedReport.date}</Text>
                  <Text style={styles.modalRow}>🕐 آخر تحديث: {selectedReport.updatedAt}</Text>
                  {selectedReport.reply && (
                    <Text style={styles.modalRow}>💬 رد الشرطة: {selectedReport.reply}</Text>
                  )}
                </>
              )}
              <TouchableOpacity style={styles.closeBtn} onPress={() => setSelectedReport(null)}>
                <Text style={styles.closeBtnText}>إغلاق</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal تحديث الحالة */}
      <Modal visible={showStatusModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>تحديث حالة البلاغ</Text>
            <Text style={styles.modalSubtitle}>{actionReport?.title}</Text>
            {statusOptions.map(status => {
              const sc = statusConfig[status] || { color: '#888', bg: '#f0f0f0' };
              return (
                <TouchableOpacity
                  key={status}
                  style={[styles.statusOption, { backgroundColor: sc.bg, borderColor: sc.color }]}
                  onPress={() => {

                    console.log('CLICKED');

                    handleUpdateStatus(status);

                  }}
                  disabled={updating}
                >
                  <Text style={[styles.statusOptionText, { color: sc.color }]}>
                    {actionReport?.status === status ? '✔ ' : ''}{status}
                  </Text>
                </TouchableOpacity>
              );
            })}
            <TouchableOpacity style={[styles.closeBtn, { backgroundColor: '#aaa' }]} onPress={() => setShowStatusModal(false)}>
              <Text style={styles.closeBtnText}>إلغاء</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal الرد */}
      <Modal visible={showReplyModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>الرد على البلاغ</Text>
            <Text style={styles.modalSubtitle}>{actionReport?.title}</Text>
            <TextInput
              style={styles.replyInput}
              placeholder="اكتب ردك هنا..."
              value={replyText}
              onChangeText={setReplyText}
              multiline
              numberOfLines={4}
              textAlign="right"
            />
            <TouchableOpacity
              style={[styles.closeBtn, { backgroundColor: '#8e44ad', marginBottom: 8 }]}
              onPress={handleSendReply}
              disabled={updating}
            >
              <Text style={styles.closeBtnText}>{updating ? 'جاري الإرسال...' : '📨 إرسال الرد'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.closeBtn, { backgroundColor: '#aaa' }]} onPress={() => setShowReplyModal(false)}>
              <Text style={styles.closeBtnText}>إلغاء</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal تعيين ضابط */}
      <Modal visible={showAssignModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>تعيين ضابط</Text>
            <Text style={styles.modalSubtitle}>{actionReport?.title}</Text>
            <ScrollView>
              {officers.length === 0 ? (
                <Text style={{ textAlign: 'center', color: '#888', marginTop: 20 }}>لا يوجد ضباط</Text>
              ) : (
                officers.map(officer => (
                  <TouchableOpacity
                    key={officer.id}
                    style={[styles.statusOption, { backgroundColor: '#ebf5fb', borderColor: '#2980b9' }]}
                    onPress={() => handleAssignOfficer(officer.id)}
                  >
                    <Text style={[styles.statusOptionText, { color: '#2980b9' }]}>
                      👮 {officer.name} — @{officer.username}
                    </Text>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
            <TouchableOpacity style={[styles.closeBtn, { backgroundColor: '#aaa', marginTop: 10 }]} onPress={() => setShowAssignModal(false)}>
              <Text style={styles.closeBtnText}>إلغاء</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4f8' },
  header: {
    backgroundColor: '#1a3a6e', padding: 20, paddingTop: 50,
    flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between',
  },
  backBtn: { color: 'white', fontSize: 16 },
  headerTitle: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  content: { padding: 12 },
  statsRow: { flexDirection: 'row-reverse', gap: 8, marginBottom: 12 },
  statBox: {
    flex: 1, backgroundColor: 'white', borderRadius: 10, padding: 10,
    alignItems: 'center', borderTopWidth: 3,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  statNum: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50' },
  statLbl: { fontSize: 10, color: '#888', textAlign: 'center', marginTop: 2 },
  searchInput: {
    backgroundColor: 'white', borderWidth: 1.5, borderColor: '#ddd',
    borderRadius: 10, padding: 10, fontSize: 13, marginBottom: 10,
  },
  filtersRow: { marginBottom: 12 },
  filterBtn: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
    backgroundColor: 'white', marginRight: 8, borderWidth: 1.5, borderColor: '#ddd',
  },
  filterBtnActive: { backgroundColor: '#1a3a6e', borderColor: '#1a3a6e' },
  filterText: { fontSize: 12, color: '#555' },
  filterTextActive: { color: 'white', fontWeight: 'bold' },
  emptyText: { textAlign: 'center', color: '#888', marginTop: 40, fontSize: 15 },
  card: {
    backgroundColor: 'white', borderRadius: 14, padding: 14,
    marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  cardTop: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  cardTitle: { fontSize: 15, fontWeight: 'bold', color: '#2c3e50', flex: 1, textAlign: 'right' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, marginLeft: 8 },
  statusText: { fontSize: 11, fontWeight: 'bold' },
  cardInfo: { fontSize: 12, color: '#666', textAlign: 'right', marginBottom: 3 },
  cardId: { fontSize: 11, color: '#aaa', textAlign: 'right', marginBottom: 3 },
  progressRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', marginTop: 10, marginBottom: 8 },
  progressStep: { alignItems: 'center', flex: 1 },
  progressDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#ddd', marginBottom: 4 },
  progressDotActive: { backgroundColor: '#1a3a6e' },
  progressLabel: { fontSize: 9, color: '#aaa', textAlign: 'center' },
  progressLabelActive: { color: '#1a3a6e', fontWeight: 'bold' },
  replyBox: { backgroundColor: '#eef2ff', borderRadius: 8, padding: 10, marginTop: 8 },
  replyLabel: { fontSize: 12, fontWeight: 'bold', color: '#1a3a6e', textAlign: 'right' },
  replyText: { fontSize: 13, color: '#333', textAlign: 'right', marginTop: 4 },
  ratingBox: { marginTop: 8, alignItems: 'flex-end' },
  ratingLabel: { fontSize: 12, color: '#555', marginBottom: 4 },
  starsRow: { flexDirection: 'row-reverse' },
  star: { fontSize: 22, marginHorizontal: 2 },
  adminBtns: { flexDirection: 'row', gap: 8, marginTop: 10 },
  adminBtn: { flex: 1, borderRadius: 8, padding: 8, alignItems: 'center' },
  adminBtnText: { color: 'white', fontWeight: 'bold', fontSize: 12 },
  detailsBtn: {
    marginTop: 10, backgroundColor: '#eef2ff',
    padding: 8, borderRadius: 8, alignItems: 'center',
  },
  detailsBtnText: { color: '#1a3a6e', fontWeight: 'bold', fontSize: 13 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: 'white', borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: 20, maxHeight: '80%',
  },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#1a3a6e', textAlign: 'center', marginBottom: 8 },
  modalSubtitle: { fontSize: 13, color: '#666', textAlign: 'center', marginBottom: 16 },
  modalRow: { fontSize: 14, color: '#333', textAlign: 'right', marginBottom: 10, lineHeight: 22 },
  statusOption: {
    borderRadius: 10, padding: 12, marginBottom: 8,
    borderWidth: 1.5, alignItems: 'center',
  },
  statusOptionText: { fontWeight: 'bold', fontSize: 14 },
  replyInput: {
    backgroundColor: '#f5f7fa', borderWidth: 1.5, borderColor: '#ddd',
    borderRadius: 10, padding: 12, fontSize: 14, height: 120,
    textAlignVertical: 'top', marginBottom: 14,
  },
  closeBtn: { backgroundColor: '#1a3a6e', padding: 12, borderRadius: 10, alignItems: 'center', marginTop: 6 },
  closeBtnText: { color: 'white', fontWeight: 'bold', fontSize: 15 },
});