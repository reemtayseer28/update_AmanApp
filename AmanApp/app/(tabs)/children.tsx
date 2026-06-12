import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { useState, useEffect, useRef } from 'react';
import { API_URL } from '../../constants/api';


const tips = [
  { icon: '🚫', text: 'لا تذهب مع غريب أبداً', color: '#e74c3c' },
  { icon: '📱', text: 'احفظ رقم هاتف أهلك عن ظهر قلب', color: '#2980b9' },
  { icon: '🔒', text: 'لا تشارك كلمة السر مع أحد', color: '#8e44ad' },
  { icon: '🆘', text: 'اتصل بـ 911 عند الطوارئ', color: '#e74c3c' },
  { icon: '🌐', text: 'لا تضغط على روابط من غرباء', color: '#e67e22' },
  { icon: '📍', text: 'إذا ضعت، ابقَ في مكانك واطلب المساعدة', color: '#27ae60' },
];

const amalMessages = [
  'لا تفتح الباب لغريب أبداً 🚪',
  'كلمة السر سرّك، لا تخبر أحداً! 🔒',
  'أنتِ قوية وذكية، ثقي بنفسك! 💪',
  'أخبري أهلك دائماً أين أنتِ 📍',
];

const samidMessages = [
  'في الطوارئ اتصل 911 فوراً 📞',
  'الشرطة صديقك، لا تخف منها 👮',
  'انظر يميناً ويساراً قبل عبور الشارع 🚦',
  'إذا ضعت، ابقَ في مكانك واطلب المساعدة 🏃',
];

const sections = [
  {
    id: 1, icon: '🛡️', title: 'السلامة الشخصية',
    desc: 'تعلم كيف تحمي نفسك من الغرباء والمخاطر',
    color: '#8e44ad', bg: '#f4ebf7', darkColor: '#6c3483',
    questions: [
      { q: 'ماذا تفعل لو طلب منك غريب أن تذهب معه؟', options: ['أذهب معه', 'أرفض وأبتعد وأخبر أهلي', 'أتردد'], correct: 1 },
      { q: 'هل تشارك كلمة سرك مع صديقك؟', options: ['نعم', 'أحياناً', 'لا أبداً'], correct: 2 },
      { q: 'ماذا تفعل إذا ضعت في مكان عام؟', options: ['أبكي وأركض', 'أبقى في مكاني وأطلب المساعدة', 'أذهب مع أي شخص'], correct: 1 },
    ],
    readContent: 'السلامة الشخصية تعني حماية نفسك من أي شخص أو موقف قد يؤذيك. لا تذهب أبداً مع شخص لا تعرفه، حتى لو كان لطيفاً. دائماً أخبر أهلك أين أنت، واحفظ رقم هاتفهم عن ظهر قلب.',
  },
  {
    id: 2, icon: '🚦', title: 'السلامة المرورية',
    desc: 'تعلم عبور الشارع والسير بأمان',
    color: '#e67e22', bg: '#fdf2e9', darkColor: '#d35400',
    questions: [
      { q: 'قبل عبور الشارع، ماذا تفعل؟', options: ['أركض بسرعة', 'أنظر يميناً ويساراً ثم أعبر', 'أعبر دون نظر'], correct: 1 },
      { q: 'أين يجب أن تسير في الشارع؟', options: ['في المنتصف', 'على الرصيف', 'بجانب السيارات'], correct: 1 },
    ],
    readContent: 'عند عبور الشارع، قف دائماً عند الرصيف وانظر يميناً ثم يساراً ثم يميناً مرة أخرى. لا تركض أبداً عند العبور، وانتبه للسيارات حتى لو كان الضوء أخضر.',
  },
  {
    id: 3, icon: '💻', title: 'الأمن الإلكتروني',
    desc: 'احذر الغرباء والروابط الخطيرة على الإنترنت',
    color: '#2980b9', bg: '#ebf5fb', darkColor: '#1a5276',
    questions: [
      { q: 'تلقيت رسالة من شخص لا تعرفه، ماذا تفعل؟', options: ['أرد عليه', 'أخبر أهلي فوراً', 'أضغط على الرابط'], correct: 1 },
      { q: 'هل تشارك صورك مع غرباء على الإنترنت؟', options: ['نعم', 'أحياناً', 'لا أبداً'], correct: 2 },
    ],
    readContent: 'الإنترنت مكان رائع للتعلم، لكن فيه مخاطر. لا تتحدث مع غرباء على الإنترنت، ولا تشارك صورك أو معلوماتك الشخصية مع أحد. إذا رأيت شيئاً يخيفك، أخبر أهلك فوراً.',
  },
  {
    id: 4, icon: '🚨', title: 'حالات الطوارئ',
    desc: 'ماذا تفعل عند الخطر وكيف تطلب المساعدة',
    color: '#e74c3c', bg: '#fdedec', darkColor: '#c0392b',
    questions: [
      { q: 'ما هو رقم الطوارئ؟', options: ['123', '911', '555'], correct: 1 },
      { q: 'شعرت بدخان في البيت، ماذا تفعل؟', options: ['أختبئ تحت السرير', 'أخرج بسرعة وأنادي بصوت عالٍ', 'أنام'], correct: 1 },
    ],
    readContent: 'رقم الطوارئ هو 911، احفظه جيداً. إذا شعرت بخطر، اصرخ بصوت عالٍ لجذب الانتباه. في حالة حريق، لا تختبئ، بل اخرج فوراً وابتعد عن الدخان.',
  },
];

const badges = [
  { id: 1, icon: '🏅', title: 'وسام الشجاعة', points: 10, color: '#e67e22' },
  { id: 2, icon: '🧠', title: 'وسام الذكاء', points: 20, color: '#9b59b6' },
  { id: 3, icon: '🛡️', title: 'وسام الحماية', points: 30, color: '#2980b9' },
  { id: 4, icon: '⭐', title: 'بطل اليوم', points: 50, color: '#f39c12' },
];

export default function ChildrenScreen() {
  const router = useRouter();
  const [points, setPoints] = useState(0);
  const [activeSection, setActiveSection] = useState<any>(null);
  const [mode, setMode] = useState<'quiz' | 'read' | null>(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answered, setAnswered] = useState<number | null>(null);
  const [tipIndex, setTipIndex] = useState(0);
  const [msgIndex, setMsgIndex] = useState(0);

  // ✅ داخل الـ component
  const [awarenessItems, setAwarenessItems] = useState<any[]>([]);
  const [selectedItem, setSelectedItem] = useState<any>(null);

  const bounceAnim = useRef(new Animated.Value(1)).current;
  const tipAnim = useRef(new Animated.Value(1)).current;
  const scaleAnims = useRef(sections.map(() => new Animated.Value(1))).current;

  useEffect(() => {
    const tipInterval = setInterval(() => {
      Animated.sequence([
        Animated.timing(tipAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
        Animated.timing(tipAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]).start();
      setTipIndex(i => (i + 1) % tips.length);
    }, 3500);

    const msgInterval = setInterval(() => {
      setMsgIndex(i => (i + 1) % amalMessages.length);
    }, 5000);

    return () => { clearInterval(tipInterval); clearInterval(msgInterval); };
  }, []);

  // ✅ fetch منفصل
  useEffect(() => {
    fetch(`${API_URL}/awareness/children`)

      .then(r => r.json())
      .then(data => { if (data.items) setAwarenessItems(data.items); })
      .catch(() => { });
  }, []);

  const bounce = () => {
    Animated.sequence([
      Animated.timing(bounceAnim, { toValue: 1.3, duration: 150, useNativeDriver: true }),
      Animated.timing(bounceAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
    ]).start();
  };

  const pressCard = (index: number) => {
    Animated.sequence([
      Animated.timing(scaleAnims[index], { toValue: 0.95, duration: 100, useNativeDriver: true }),
      Animated.timing(scaleAnims[index], { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();
  };

  const handleAnswer = (index: number) => {
    setAnswered(index);
    if (index === activeSection.questions[currentQ].correct) {
      setPoints(p => p + 10);
      bounce();
    }
  };

  const nextQuestion = () => {
    if (currentQ + 1 < activeSection.questions.length) {
      setCurrentQ(q => q + 1);
      setAnswered(null);
    } else {
      setActiveSection(null);
      setMode(null);
      setCurrentQ(0);
      setAnswered(null);
    }
  };

  const earnedBadges = badges.filter(b => points >= b.points);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>

        <View style={styles.header}>
          <Text style={styles.star1}>✨</Text>
          <Text style={styles.star2}>🌟</Text>
          <Text style={styles.star3}>⭐</Text>

          <TouchableOpacity onPress={() => router.replace('/home')} style={styles.backBtn}>
            <Text style={styles.backText}>→ رجوع</Text>
          </TouchableOpacity>

          <View style={styles.heroRow}>
            <View style={styles.characterCard}>
              <View style={[styles.charCircle, { backgroundColor: '#c8e6ff' }]}>
                <Text style={styles.characterEmoji}>👮</Text>
              </View>
              <Text style={styles.characterName}>صامد</Text>
              <View style={styles.speechBubble}>
                <Text style={styles.speechText}>{samidMessages[msgIndex]}</Text>
              </View>
            </View>

            <View style={styles.heroBanner}>
              <Text style={styles.heroTitle}>مرحباً بك في{'\n'}عالم الأمان 🌟</Text>
              <Text style={styles.heroSub}>تعلم • العب • احمِ نفسك</Text>
              <Animated.View style={[styles.pointsBadge, { transform: [{ scale: bounceAnim }] }]}>
                <Text style={styles.pointsText}>⭐ {points} نقطة</Text>
              </Animated.View>
            </View>

            <View style={styles.characterCard}>
              <View style={[styles.charCircle, { backgroundColor: '#f8c8e8' }]}>
                <Text style={styles.characterEmoji}>👧</Text>
              </View>
              <Text style={styles.characterName}>أمل</Text>
              <View style={[styles.speechBubble, { backgroundColor: '#fff0f8' }]}>
                <Text style={styles.speechText}>{amalMessages[msgIndex]}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.tipBox}>
          <View style={styles.tipHeader}>
            <Text style={styles.tipTitle}>💡 هل تعلم؟</Text>
            <View style={styles.tipDots}>
              {tips.map((_, i) => (
                <View key={i} style={[styles.dot, i === tipIndex && styles.dotActive]} />
              ))}
            </View>
          </View>
          <Animated.View style={{ opacity: tipAnim }}>
            <View style={[styles.tipContent, { borderLeftColor: tips[tipIndex].color }]}>
              <Text style={styles.tipIcon}>{tips[tipIndex].icon}</Text>
              <Text style={styles.tipText}>{tips[tipIndex].text}</Text>
            </View>
          </Animated.View>
        </View>

        {!activeSection ? (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>📚 تعلم وألعب</Text>
            </View>

            <View style={styles.grid}>
              {sections.map((sec, index) => (
                <Animated.View key={sec.id} style={{ transform: [{ scale: scaleAnims[index] }], width: '47%' }}>
                  <View style={[styles.secCard, { backgroundColor: sec.bg, borderColor: sec.color }]}>
                    <View style={[styles.secIconBg, { backgroundColor: sec.color + '33' }]}>
                      <Text style={styles.secIcon}>{sec.icon}</Text>
                    </View>
                    <Text style={[styles.secTitle, { color: sec.darkColor }]}>{sec.title}</Text>
                    <Text style={styles.secDesc}>{sec.desc}</Text>
                    <View style={styles.secBtns}>
                      <TouchableOpacity
                        style={[styles.secBtn, { backgroundColor: sec.color }]}
                        onPress={() => { pressCard(index); setActiveSection(sec); setMode('quiz'); setCurrentQ(0); setAnswered(null); }}
                      >
                        <Text style={styles.secBtnText}>🎮 العب</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.secBtnOutline, { borderColor: sec.color }]}
                        onPress={() => { pressCard(index); setActiveSection(sec); setMode('read'); }}
                      >
                        <Text style={[styles.secBtnOutlineText, { color: sec.color }]}>📘 اقرأ</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </Animated.View>
              ))}
            </View>

            {awarenessItems.length > 0 && (
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>📚 محتوى توعوي</Text>
              </View>
            )}
            {awarenessItems.map(item => (
              <TouchableOpacity key={item.id} style={styles.awarenessCard} onPress={() => setSelectedItem(item)}>
                <Text style={styles.awarenessIcon}>
                  {item.type === 'video' ? '🎥' : item.type === 'tip' ? '💡' : '📰'}
                </Text>
                <View style={styles.awarenessInfo}>
                  <Text style={styles.awarenessTitle}>{item.title}</Text>
                  <Text style={styles.awarenessContent} numberOfLines={2}>{item.content}</Text>
                </View>
              </TouchableOpacity>
            ))}

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>🏆 إنجازاتك</Text>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.badgesScroll}>
              {badges.map(b => {
                const earned = earnedBadges.includes(b);
                const progress = Math.min((points / b.points) * 100, 100);
                return (
                  <View key={b.id} style={[styles.badgeCard, earned ? { backgroundColor: b.color + '22', borderColor: b.color } : styles.badgeLocked]}>
                    <Text style={styles.badgeIcon}>{earned ? b.icon : '🔒'}</Text>
                    <Text style={[styles.badgeTitle, earned && { color: b.color }]}>{b.title}</Text>
                    <Text style={styles.badgePoints}>{b.points} نقطة</Text>
                    <View style={styles.progressBar}>
                      <View style={[styles.progressFill, { width: `${progress}%` as any, backgroundColor: earned ? b.color : '#ddd' }]} />
                    </View>
                    {earned && <Text style={styles.earnedTag}>✔ حصلت عليه!</Text>}
                    {!earned && <Text style={styles.lockedTag}>ناقصك {b.points - points} نقطة</Text>}
                  </View>
                );
              })}
            </ScrollView>

            <View style={styles.footer}>
              <Text style={styles.footerText}>🌟 أنت بطل! استمر في التعلم والحماية 🌟</Text>
            </View>
          </>
        ) : mode === 'read' ? (
          <View style={styles.readCard}>
            <Text style={styles.readIcon}>{activeSection.icon}</Text>
            <Text style={[styles.readTitle, { color: activeSection.color }]}>{activeSection.title}</Text>
            <Text style={styles.readContent}>{activeSection.readContent}</Text>
            <TouchableOpacity
              style={[styles.readPlayBtn, { backgroundColor: activeSection.color }]}
              onPress={() => { setMode('quiz'); setCurrentQ(0); setAnswered(null); }}
            >
              <Text style={styles.readPlayText}>🎮 جرب اللعبة الآن!</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { setActiveSection(null); setMode(null); }} style={styles.exitBtn}>
              <Text style={styles.exitBtnText}>← رجوع</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.quizWrapper}>
            <View style={[styles.quizCard, { borderTopColor: activeSection.color }]}>
              <Text style={styles.quizHeader}>{activeSection.icon} {activeSection.title}</Text>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, {
                  width: `${((currentQ + 1) / activeSection.questions.length) * 100}%` as any,
                  backgroundColor: activeSection.color
                }]} />
              </View>
              <Text style={styles.quizProgress}>سؤال {currentQ + 1} من {activeSection.questions.length}</Text>
              <Text style={styles.quizQ}>{activeSection.questions[currentQ].q}</Text>

              {activeSection.questions[currentQ].options.map((opt: string, i: number) => (
                <TouchableOpacity
                  key={i}
                  style={[
                    styles.optBtn,
                    answered !== null && i === activeSection.questions[currentQ].correct && styles.optCorrect,
                    answered !== null && i === answered && i !== activeSection.questions[currentQ].correct && styles.optWrong,
                  ]}
                  onPress={() => answered === null && handleAnswer(i)}
                >
                  <Text style={styles.optNum}>{['أ', 'ب', 'ج'][i]}</Text>
                  <Text style={styles.optText}>{opt}</Text>
                </TouchableOpacity>
              ))}

              {answered !== null && (
                <View style={[styles.feedbackBox, { backgroundColor: answered === activeSection.questions[currentQ].correct ? '#e9f7ef' : '#fdedec' }]}>
                  <Text style={styles.feedbackText}>
                    {answered === activeSection.questions[currentQ].correct ? '🎉 إجابة صحيحة! +10 نقاط' : '❌ إجابة خاطئة!'}
                  </Text>
                  <TouchableOpacity style={[styles.nextBtn, { backgroundColor: activeSection.color }]} onPress={nextQuestion}>
                    <Text style={styles.nextBtnText}>
                      {currentQ + 1 < activeSection.questions.length ? 'السؤال التالي ←' : '🏁 إنهاء'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}

              <TouchableOpacity onPress={() => { setActiveSection(null); setMode(null); }} style={styles.exitBtn}>
                <Text style={styles.exitBtnText}>← خروج</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4ff' },
  scroll: { paddingBottom: 30 },
  header: {
    backgroundColor: '#3b1f6e',
    paddingTop: 50, paddingBottom: 20, paddingHorizontal: 12,
    borderBottomLeftRadius: 30, borderBottomRightRadius: 30,
    overflow: 'hidden',
  },
  star1: { position: 'absolute', top: 15, left: 15, fontSize: 18, opacity: 0.4 },
  star2: { position: 'absolute', top: 55, left: 50, fontSize: 12, opacity: 0.3 },
  star3: { position: 'absolute', top: 25, right: 30, fontSize: 16, opacity: 0.4 },
  backBtn: { marginBottom: 8 },
  backText: { color: 'white', fontSize: 15 },
  heroRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  characterCard: { alignItems: 'center', width: 90 },
  charCircle: {
    width: 65, height: 65, borderRadius: 33,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 4, borderWidth: 2, borderColor: 'white',
  },
  characterEmoji: { fontSize: 38 },
  characterName: { color: 'white', fontWeight: 'bold', fontSize: 13, marginBottom: 6 },
  speechBubble: {
    backgroundColor: '#fff8e7', borderRadius: 10, padding: 6,
    maxWidth: 90, borderWidth: 1, borderColor: '#f39c12',
  },
  speechText: { fontSize: 9, color: '#333', textAlign: 'center', lineHeight: 14 },
  heroBanner: { alignItems: 'center', flex: 1, paddingHorizontal: 6 },
  heroTitle: { color: 'white', fontSize: 16, fontWeight: 'bold', textAlign: 'center', lineHeight: 24 },
  heroSub: { color: '#e8d5f5', fontSize: 11, marginTop: 4, marginBottom: 8 },
  pointsBadge: { backgroundColor: '#f39c12', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 5 },
  pointsText: { color: 'white', fontWeight: 'bold', fontSize: 13 },
  tipBox: {
    backgroundColor: '#fffde7', marginHorizontal: 10, marginTop: 10, marginBottom: 8,
    borderRadius: 14, padding: 12,
    shadowColor: '#f39c12', shadowOpacity: 0.1, shadowRadius: 6, elevation: 2,
  },
  tipHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  tipTitle: { fontWeight: 'bold', color: '#e67e22', fontSize: 13 },
  tipDots: { flexDirection: 'row', gap: 4 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#ddd' },
  dotActive: { backgroundColor: '#f39c12', width: 16, borderRadius: 3 },
  tipContent: { flexDirection: 'row-reverse', alignItems: 'center', borderLeftWidth: 3, paddingLeft: 8, gap: 8 },
  tipIcon: { fontSize: 22 },
  tipText: { fontSize: 13, color: '#333', flex: 1, textAlign: 'right', lineHeight: 20 },
  sectionHeader: { paddingHorizontal: 10, marginBottom: 8, marginTop: 4 },
  sectionTitle: { fontSize: 17, fontWeight: 'bold', color: '#3b1f6e', textAlign: 'right' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 8, gap: 10, justifyContent: 'space-between', marginBottom: 6 },
  secCard: {
    borderRadius: 18, padding: 14, alignItems: 'center', borderWidth: 2,
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 8, elevation: 4,
  },
  secIconBg: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  secIcon: { fontSize: 32 },
  secTitle: { fontSize: 13, fontWeight: 'bold', textAlign: 'center', marginBottom: 4 },
  secDesc: { fontSize: 10, color: '#666', textAlign: 'center', marginBottom: 10, lineHeight: 16 },
  secBtns: { flexDirection: 'row', gap: 6, width: '100%' },
  secBtn: { flex: 1, borderRadius: 10, paddingVertical: 7, alignItems: 'center' },
  secBtnText: { color: 'white', fontSize: 11, fontWeight: 'bold' },
  secBtnOutline: { flex: 1, borderRadius: 10, paddingVertical: 7, alignItems: 'center', borderWidth: 1.5, backgroundColor: 'white' },
  secBtnOutlineText: { fontSize: 11, fontWeight: 'bold' },
  awarenessCard: {
    backgroundColor: 'white', borderRadius: 14, padding: 14,
    marginHorizontal: 12, marginBottom: 10, flexDirection: 'row-reverse',
    gap: 12, alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  awarenessIcon: { fontSize: 30 },
  awarenessInfo: { flex: 1 },
  awarenessTitle: { fontSize: 14, fontWeight: 'bold', color: '#333', textAlign: 'right' },
  awarenessContent: { fontSize: 12, color: '#666', textAlign: 'right', marginTop: 4 },
  badgesScroll: { paddingHorizontal: 10, paddingBottom: 8 },
  badgeCard: {
    width: 120, borderRadius: 16, padding: 12, alignItems: 'center',
    marginRight: 10, borderWidth: 2,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, elevation: 3,
  },
  badgeLocked: { backgroundColor: '#f5f5f5', borderColor: '#e0e0e0' },
  badgeIcon: { fontSize: 32, marginBottom: 6 },
  badgeTitle: { fontSize: 11, fontWeight: 'bold', textAlign: 'center', color: '#555', marginBottom: 4 },
  badgePoints: { fontSize: 10, color: '#888', marginBottom: 6 },
  progressBar: { height: 6, backgroundColor: '#eee', borderRadius: 3, width: '100%', overflow: 'hidden', marginBottom: 4 },
  progressFill: { height: 6, borderRadius: 3 },
  earnedTag: { fontSize: 10, color: '#27ae60', fontWeight: 'bold' },
  lockedTag: { fontSize: 9, color: '#aaa', textAlign: 'center' },
  footer: { margin: 12, backgroundColor: '#3b1f6e', borderRadius: 16, padding: 16, alignItems: 'center' },
  footerText: { color: 'white', fontSize: 14, fontWeight: 'bold', textAlign: 'center' },
  readCard: { margin: 12, backgroundColor: 'white', borderRadius: 20, padding: 20, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 10, elevation: 4 },
  readIcon: { fontSize: 50, marginBottom: 10 },
  readTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 16 },
  readContent: { fontSize: 15, color: '#444', textAlign: 'right', lineHeight: 26, marginBottom: 20 },
  readPlayBtn: { borderRadius: 14, padding: 14, width: '100%', alignItems: 'center', marginBottom: 10 },
  readPlayText: { color: 'white', fontWeight: 'bold', fontSize: 15 },
  quizWrapper: { padding: 10 },
  quizCard: { backgroundColor: 'white', borderRadius: 22, padding: 18, borderTopWidth: 5, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 10, elevation: 4 },
  quizHeader: { fontSize: 17, fontWeight: 'bold', color: '#3b1f6e', textAlign: 'center', marginBottom: 10 },
  quizProgress: { fontSize: 11, color: '#888', textAlign: 'center', marginBottom: 14 },
  quizQ: { fontSize: 15, fontWeight: 'bold', color: '#333', textAlign: 'right', marginBottom: 14, lineHeight: 24 },
  optBtn: { flexDirection: 'row-reverse', alignItems: 'center', backgroundColor: '#f8f9ff', borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 2, borderColor: '#e8ecff', gap: 10 },
  optCorrect: { backgroundColor: '#e9f7ef', borderColor: '#27ae60' },
  optWrong: { backgroundColor: '#fdedec', borderColor: '#e74c3c' },
  optNum: { width: 26, height: 26, borderRadius: 13, backgroundColor: '#3b1f6e', color: 'white', textAlign: 'center', lineHeight: 26, fontSize: 12, fontWeight: 'bold' },
  optText: { fontSize: 13, color: '#333', flex: 1, textAlign: 'right' },
  feedbackBox: { borderRadius: 12, padding: 12, marginTop: 8 },
  feedbackText: { fontSize: 14, fontWeight: 'bold', textAlign: 'center', marginBottom: 10, color: '#333' },
  nextBtn: { borderRadius: 12, padding: 12, alignItems: 'center' },
  nextBtnText: { color: 'white', fontWeight: 'bold', fontSize: 14 },
  exitBtn: { alignItems: 'center', padding: 10, marginTop: 6 },
  exitBtnText: { color: '#888', fontSize: 13 },
});