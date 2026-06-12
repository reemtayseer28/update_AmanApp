import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Dimensions, SafeAreaView, StatusBar, Platform, Image
} from 'react-native';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a3a6e" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Header */}
        <View style={styles.header}>
          <Image
            source={require('../../assets/images/logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.appName}>أمان</Text>
          <Text style={styles.appSub}>مساعد الشرطة المجتمعية الفلسطينية</Text>
        </View>

        {/* أمل وصامد */}
        <View style={styles.charactersSection}>
          <View style={styles.characterCard}>
            <Image
              source={require('../../assets/images/samed.png')}
              style={styles.characterImg}
              resizeMode="contain"
            />
            <View style={styles.speechBubbleLeft}>
              <Text style={styles.speechText}>أهلاً! أنا صامد 👋{'\n'}معك دايماً للمساعدة!</Text>
            </View>
          </View>

          <View style={styles.characterCard}>
            <View style={styles.speechBubbleRight}>
              <Text style={styles.speechText}>مرحباً! أنا أمل 😊{'\n'}هنا لخدمتك في كل وقت!</Text>
            </View>
            <Image
              source={require('../../assets/images/amal.png')}
              style={styles.characterImg}
              resizeMode="contain"
            />
          </View>
        </View>

        {/* عن التطبيق */}
        <View style={styles.aboutSection}>
          <Text style={styles.aboutTitle}>عن تطبيق أمان</Text>
          <View style={styles.aboutUnderline} />
          <Text style={styles.aboutText}>
            تطبيق <Text style={styles.boldBlue}>أمان</Text> هو منصة رقمية متطورة طوّرتها{' '}
            <Text style={styles.boldBlue}>الشرطة المجتمعية الفلسطينية</Text> لتعزيز التواصل
            بين المواطن والجهات الأمنية. يتيح لك تقديم البلاغات ومتابعتها لحظةً بلحظة،
            والتواصل مع ضباط متخصصين، والاستفادة من مساعد ذكي متاح على مدار الساعة.
            نؤمن بأن الأمن مسؤولية مشتركة، وأمان هو جسر الثقة بينك وبين شرطتك.
          </Text>
        </View>

        {/* مميزات */}
        <View style={styles.featuresSection}>
          {[
            { icon: '🚨', text: 'تقديم البلاغات بسهولة وسرعة' },
            { icon: '📋', text: 'متابعة حالة البلاغ في الوقت الفعلي' },
            { icon: '🔔', text: 'إشعارات فورية عند تحديث بلاغك' },
            { icon: '💬', text: 'مساعد ذكي للإجابة على استفساراتك' },
            { icon: '👮', text: 'ضباط متخصصون لخدمتك' },
            { icon: '🔒', text: 'خصوصية تامة وأمان عالٍ للبيانات' },
          ].map((f, i) => (
            <View key={i} style={styles.featureRow}>
              <Text style={styles.featureIcon}>{f.icon}</Text>
              <Text style={styles.featureText}>{f.text}</Text>
            </View>
          ))}
        </View>

        {/* أزرار */}
        <View style={styles.btnsSection}>
          <TouchableOpacity
            style={styles.loginBtn}
          onPress={() => router.push('/login' as any)}
            activeOpacity={0.85}
          >
            <Text style={styles.loginBtnText}> تسجيل الدخول</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.registerBtn}
            onPress={() => router.push('/register' as any)}
            activeOpacity={0.85}
          >
            <Text style={styles.registerBtnText}> إنشاء حساب جديد</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.footer}>© 2025 الشرطة المجتمعية الفلسطينية</Text>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f7f9fc' },
  scroll: { paddingBottom: 40 },

  // Header
  header: {
    backgroundColor: '#1a3a6e',
    alignItems: 'center',
    paddingTop: Platform.OS === 'android' ? 50 : 30,
    paddingBottom: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  logo: { width: 90, height: 90, marginBottom: 10 },
  appName: { fontSize: 34, fontWeight: '900', color: '#fff', letterSpacing: 4 },
  appSub: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 4 },

  // Characters
  charactersSection: {
    paddingHorizontal: 16,
    paddingTop: 24,
    gap: 16,
  },
  characterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  characterImg: {
    width: 110,
    height: 130,
  },
  speechBubbleLeft: {
    flex: 1,
    backgroundColor: '#1a3a6e',
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    padding: 12,
  },
  speechBubbleRight: {
    flex: 1,
    backgroundColor: '#2980b9',
    borderRadius: 16,
    borderBottomRightRadius: 4,
    padding: 12,
  },
  speechText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'right',
    lineHeight: 22,
  },

  // About
  aboutSection: {
    margin: 16,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    ...Platform.select({
      web: { boxShadow: '0 2px 10px rgba(0,0,0,0.07)' },
      default: { shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 8, elevation: 3 },
    }),
  },
  aboutTitle: {
    fontSize: 18, fontWeight: '800', color: '#1a3a6e',
    textAlign: 'right', marginBottom: 6,
  },
  aboutUnderline: {
    width: 40, height: 4, backgroundColor: '#1a3a6e',
    borderRadius: 2, alignSelf: 'flex-end', marginBottom: 12,
  },
  aboutText: {
    fontSize: 14, color: '#555', lineHeight: 24, textAlign: 'right',
  },
  boldBlue: { fontWeight: 'bold', color: '#1a3a6e' },

  // Features
  featuresSection: {
    marginHorizontal: 16,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    ...Platform.select({
      web: { boxShadow: '0 2px 10px rgba(0,0,0,0.07)' },
      default: { shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 8, elevation: 3 },
    }),
  },
  featureRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  featureIcon: { fontSize: 22 },
  featureText: { fontSize: 14, color: '#333', textAlign: 'right', flex: 1 },

  // Buttons
  btnsSection: {
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 20,
  },
  loginBtn: {
    backgroundColor: '#1a3a6e',
    borderRadius: 14, padding: 16, alignItems: 'center',
    ...Platform.select({
      web: { boxShadow: '0 4px 15px rgba(26,58,110,0.35)' },
      default: { shadowColor: '#1a3a6e', shadowOpacity: 0.35, shadowRadius: 10, elevation: 5 },
    }),
  },
  loginBtnText: { color: '#fff', fontSize: 17, fontWeight: '800' },
  registerBtn: {
    backgroundColor: '#fff', borderRadius: 14,
    padding: 16, alignItems: 'center',
    borderWidth: 2, borderColor: '#1a3a6e',
  },
  registerBtnText: { color: '#1a3a6e', fontSize: 17, fontWeight: '800' },

  footer: { fontSize: 11, color: '#aaa', textAlign: 'center' },
});