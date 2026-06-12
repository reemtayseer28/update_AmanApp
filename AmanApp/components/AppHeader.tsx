import { View, Text, Image, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { useRouter } from 'expo-router';

interface Props {
  title: string;
  showBack?: boolean;
  backRoute?: string;
  userType?: string;
  userName?: string;
  onProfilePress?: () => void;
  onNotificationPress?: () => void;
  unreadCount?: number;
}

export default function AppHeader({
  title,
  showBack = false,
  backRoute,
  userType,
  userName,
  onProfilePress,
  onNotificationPress,
  unreadCount = 0,
}: Props) {
  const router = useRouter();

  return (
    <View style={styles.header}>

      {/* يسار — رجوع أو بروفايل */}
      {showBack ? (
        <TouchableOpacity onPress={() => backRoute ? router.replace(backRoute as any) : router.back()}>
          <Text style={styles.backBtn}>→ رجوع</Text>
        </TouchableOpacity>
      ) : onProfilePress ? (
        <TouchableOpacity style={styles.profileBtn} onPress={onProfilePress}>
          <Text style={styles.profileArrow}>▾</Text>
          <View style={styles.profileAvatar}>
            <Text style={styles.profileAvatarText}>{userName?.charAt(0)}</Text>
          </View>
        </TouchableOpacity>
      ) : (
        <View style={{ width: 60 }} />
      )}

      {/* وسط — عنوان */}
      <Text style={styles.title}>{title}</Text>

      {/* يمين — لوغو + إشعارات + badge */}
      <View style={styles.rightSide}>
        {onNotificationPress && (
          <TouchableOpacity style={styles.notifBtn} onPress={onNotificationPress}>
            <Text style={{ fontSize: 18 }}>🔔</Text>
            {unreadCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
        {userType && (
          <View style={styles.userBadge}>
            <Text style={styles.userBadgeText}>{userType}</Text>
          </View>
        )}
        <Image
          source={require('@/assets/images/logo.png')}
          style={styles.logo}
        />
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#1a3a6e',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? 50 : 20,
    paddingBottom: 20,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: { width: 45, height: 45, resizeMode: 'contain' },
  title: { color: 'white', fontSize: 18, fontWeight: 'bold', flex: 1, textAlign: 'center' },
  backBtn: { color: '#d6eaf8', fontSize: 14 },
  rightSide: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  notifBtn: { position: 'relative', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, padding: 8 },
  badge: {
    position: 'absolute', top: -4, right: -4,
    backgroundColor: '#e74c3c', borderRadius: 10,
    width: 18, height: 18, alignItems: 'center', justifyContent: 'center',
  },
  badgeText: { color: 'white', fontSize: 10, fontWeight: 'bold' },
  userBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  userBadgeText: { color: 'white', fontSize: 11, fontWeight: 'bold' },
  profileBtn: { flexDirection: 'row-reverse', alignItems: 'center', gap: 4 },
  profileAvatar: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)',
  },
  profileAvatarText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  profileArrow: { color: 'rgba(255,255,255,0.7)', fontSize: 14 },
});