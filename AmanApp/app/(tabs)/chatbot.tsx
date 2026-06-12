import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useState, useRef, useEffect } from 'react';
import { API_URL } from '../../constants/api';


const SYSTEM_PROMPT = `أنت صامد، المساعد الذكي لتطبيق الأمان - مساعد الشرطة المجتمعية الفلسطينية.
مهمتك مساعدة المواطنين في:
- الإجابة على استفساراتهم حول خدمات الشرطة المجتمعية
- توجيههم لتقديم البلاغات والشكاوى
- تقديم نصائح أمنية
تحدث دائماً باللغة العربية بأسلوب ودي ومحترم.
لا تتجاوز 3-4 جمل في ردك.`;

type Message = {
  id: number;
  text: string;
  sender: 'user' | 'bot';
  time: string;
};

type Faq = {
  id: number;
  question: string;
  answer: string;
};

const quickActions = [
  { icon: '📄', label: 'تقديم بلاغ', msg: 'كيف أقدم بلاغ؟' },
  { icon: '📍', label: 'متابعة بلاغ', msg: 'كيف أتابع بلاغي؟' },
  { icon: '🔧', label: 'الخدمات', msg: 'ما هي الخدمات المتاحة؟' },
  { icon: '👮', label: 'تواصل مع ضابط', msg: 'كيف أتواصل مع ضابط؟' },
  { icon: '🕐', label: 'ساعات العمل', msg: 'هل الخدمة متاحة 24 ساعة؟' },
];

export default function ChatbotScreen() {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: 'مرحباً! أنا صامد 👮 مساعدك الذكي.\nكيف يمكنني مساعدتك اليوم؟ 😊',
      sender: 'bot',
      time: new Date().toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' }),
    }
  ]);
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => { fetchFaqs(); }, []);

  useEffect(() => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }, [messages]);

  const fetchFaqs = async () => {
    try {
      const response = await fetch(`${API_URL}/faqs`);

      const data = await response.json();
      if (response.ok) setFaqs(data.faqs);
    } catch (e) {
      console.log('فشل جلب الأسئلة');
    }
  };

  const getTime = () => new Date().toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' });

  const sendMessage = async (text?: string) => {
    const msgText = text || input.trim();
    if (!msgText || loading) return;

    const userMsg: Message = { id: Date.now(), text: msgText, sender: 'user', time: getTime() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const faqMatch = faqs.find(f =>
      msgText === f.question ||
      f.question.includes(msgText)
    );

    if (faqMatch) {
      setTimeout(() => {
        const botMsg: Message = { id: Date.now() + 1, text: faqMatch.answer, sender: 'bot', time: getTime() };
        setMessages(prev => [...prev, botMsg]);
        setLoading(false);
      }, 600);
      return;
    }

    try {
      const response = await fetch('http://localhost:11434/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'llama3',
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: msgText }
          ],
          stream: false,
        }),
      });

      const data = await response.json();
      const botText = data.message?.content || 'عذراً، لم أفهم سؤالك.';
      const botMsg: Message = { id: Date.now() + 1, text: botText, sender: 'bot', time: getTime() };
      setMessages(prev => [...prev, botMsg]);
    } catch (e) {
      const botMsg: Message = {
        id: Date.now() + 1,
        text: 'عذراً، حدث خطأ في الاتصال 🔄',
        sender: 'bot',
        time: getTime(),
      };
      setMessages(prev => [...prev, botMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.replace('/home')}>
          <Text style={styles.backBtn}>→ رجوع</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <View style={styles.avatarCircle}>
            <Text style={styles.headerEmoji}>👮</Text>
          </View>
          <View>
            <Text style={styles.headerName}>صامد</Text>
            <Text style={styles.headerStatus}>● متصل الآن</Text>
          </View>
        </View>
        <View style={{ width: 50 }} />
      </View>

      {/* أزرار سريعة */}
      <View style={styles.quickRow}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 10, gap: 6 }}>
          {quickActions.map((a, i) => (
            <TouchableOpacity key={i} style={styles.quickBtn} onPress={() => sendMessage(a.msg)}>
              <Text style={styles.quickIcon}>{a.icon}</Text>
              <Text style={styles.quickLabel}>{a.label}</Text>
            </TouchableOpacity>
          ))}
          {faqs.map(f => (
            <TouchableOpacity key={f.id} style={styles.quickBtn} onPress={() => sendMessage(f.question)}>
              <Text style={styles.quickIcon}>❓</Text>
              <Text style={styles.quickLabel}>{f.question.substring(0, 15)}...</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* المحادثة */}
      <ScrollView
        ref={scrollRef}
        style={styles.chatArea}
        contentContainerStyle={styles.chatContent}
        showsVerticalScrollIndicator={false}
      >
        {messages.map(msg => (
          <View key={msg.id} style={[styles.msgRow, msg.sender === 'user' ? styles.msgRowUser : styles.msgRowBot]}>
            {msg.sender === 'bot' && (
              <View style={styles.botAvatarCircle}>
                <Text style={styles.botAvatarText}>👮</Text>
              </View>
            )}
            <View style={[styles.bubble, msg.sender === 'user' ? styles.bubbleUser : styles.bubbleBot]}>
              <Text style={[styles.bubbleText, msg.sender === 'user' && styles.bubbleTextUser]}>
                {msg.text}
              </Text>
              <Text style={[styles.timeText, msg.sender === 'user' && { color: '#a8d0ff' }]}>
                {msg.time}
              </Text>
            </View>
          </View>
        ))}

        {loading && (
          <View style={[styles.msgRow, styles.msgRowBot]}>
            <View style={styles.botAvatarCircle}>
              <Text style={styles.botAvatarText}>👮</Text>
            </View>
            <View style={styles.typingBubble}>
              <ActivityIndicator size="small" color="#1a3a6e" />
              <Text style={styles.typingText}>صامد يكتب...</Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Input */}
      <View style={styles.inputContainer}>
        <View style={styles.inputRow}>
          <TouchableOpacity
            style={[styles.sendBtn, (!input.trim() || loading) && styles.sendBtnDisabled]}
            onPress={() => sendMessage()}
            disabled={!input.trim() || loading}
          >
            <Text style={styles.sendIcon}>➤</Text>
          </TouchableOpacity>

          <TextInput
            style={styles.input}
            placeholder="اكتب رسالتك هنا..."
            value={input}
            onChangeText={setInput}
            onSubmitEditing={() => sendMessage()}
            textAlign="right"
            multiline
            maxLength={500}
          />

          <TouchableOpacity style={styles.micBtn}>
            <Text style={styles.micIcon}>🎤</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* زر طوارئ Floating */}
      <TouchableOpacity
        style={styles.emergencyFloat}
        onPress={() => sendMessage('حالة طارئة أحتاج مساعدة فورية')}
      >
        <Text style={styles.emergencyFloatText}>🚨</Text>
      </TouchableOpacity>

    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fb' },

  header: {
    backgroundColor: '#1a3a6e',
    paddingTop: 50, paddingBottom: 12, paddingHorizontal: 16,
    flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between',
    shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, elevation: 4,
  },
  backBtn: { color: 'white', fontSize: 15 },
  headerCenter: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10 },
  avatarCircle: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#7dff9b',
  },
  headerEmoji: { fontSize: 26 },
  headerName: { color: 'white', fontWeight: 'bold', fontSize: 15, textAlign: 'right' },
  headerStatus: { color: '#7dff9b', fontSize: 11, textAlign: 'right' },

  quickRow: {
    backgroundColor: 'white', paddingVertical: 8,
    borderBottomWidth: 1, borderBottomColor: '#eef0f5',
  },
  quickBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#f0f4ff', borderRadius: 16,
    paddingHorizontal: 10, paddingVertical: 6,
    borderWidth: 1, borderColor: '#d0d8f0',
  },
  quickIcon: { fontSize: 14 },
  quickLabel: { color: '#1a3a6e', fontSize: 11, fontWeight: '600' },

  chatArea: { flex: 1 },
  chatContent: { padding: 12, paddingBottom: 20, gap: 8 },

  msgRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, marginBottom: 4 },
  msgRowUser: { flexDirection: 'row-reverse' },
  msgRowBot: { flexDirection: 'row' },

  botAvatarCircle: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: '#1a3a6e', alignItems: 'center',
    justifyContent: 'center', marginBottom: 2,
  },
  botAvatarText: { fontSize: 18 },

  bubble: {
    maxWidth: '62%', borderRadius: 18, padding: 10,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 3, elevation: 1,
  },
  bubbleBot: {
    backgroundColor: 'white',
    borderBottomLeftRadius: 4,
    borderWidth: 1, borderColor: '#eef0f5',
  },
  bubbleUser: {
    backgroundColor: '#1a3a6e',
    borderBottomRightRadius: 4,
  },
  bubbleText: { fontSize: 13, color: '#333', lineHeight: 20, textAlign: 'right' },
  bubbleTextUser: { color: 'white' },
  timeText: { fontSize: 9, color: '#bbb', textAlign: 'left', marginTop: 3 },

  typingBubble: {
    backgroundColor: 'white', borderRadius: 18, borderBottomLeftRadius: 4,
    padding: 10, flexDirection: 'row-reverse', alignItems: 'center', gap: 6,
    borderWidth: 1, borderColor: '#eef0f5',
  },
  typingText: { color: '#888', fontSize: 12 },

  inputContainer: {
    backgroundColor: 'white',
    borderTopWidth: 1, borderTopColor: '#eef0f5',
    padding: 8,
  },
  inputRow: {
    flexDirection: 'row-reverse', alignItems: 'flex-end', gap: 6,
  },
  input: {
    flex: 1, backgroundColor: '#f5f7fb',
    borderRadius: 22, paddingHorizontal: 14, paddingVertical: 8,
    fontSize: 13, maxHeight: 90,
    borderWidth: 1, borderColor: '#e0e6f0',
  },
  sendBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#1a3a6e', alignItems: 'center', justifyContent: 'center',
  },
  sendBtnDisabled: { backgroundColor: '#c5cdd8' },
  sendIcon: { color: 'white', fontSize: 16 },
  micBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#f0f4ff', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: '#d0d8f0',
  },
  micIcon: { fontSize: 18 },

  emergencyFloat: {
    position: 'absolute', bottom: 80, left: 16,
    width: 50, height: 50, borderRadius: 25,
    backgroundColor: '#e74c3c', alignItems: 'center', justifyContent: 'center',
    shadowColor: '#e74c3c', shadowOpacity: 0.4, shadowRadius: 8, elevation: 8,
  },
  emergencyFloatText: { fontSize: 22 },
});