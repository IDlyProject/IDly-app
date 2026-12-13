import { router } from 'expo-router';
import { useRef, useState, type ReactNode, type Ref } from 'react';
import { KeyboardAvoidingView, Linking, Pressable, ScrollView, TextInput, View, type TextInputInstance, type TextInputProps } from 'react-native';

import { requestTask } from '@/components/AgentSheet';
import { GuideCapture } from '@/components/GuideCapture';
import { Icon, Owl } from '@/components/Icon';
import { Btn, Footer, LargeTitle, NavBar, NumberDot, TextBtn, Txt } from '@/components/ui';
import { useApp } from '@/data/app';
import { detectProvider, type Provider } from '@/data/mail';
import { mailTask } from '@/data/tasks';
import { c, font, GUTTER } from '@/theme';

function Field({ label, icon, right, ...input }: TextInputProps & { label: string; icon: 'at' | 'key'; right?: ReactNode; ref?: Ref<TextInputInstance> }) {
  return (
    <View style={{ gap: 7 }}>
      <Txt size={13} w={500} color={c.gray}>{label}</Txt>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, height: 50, borderRadius: 12, backgroundColor: c.card, paddingLeft: 14, paddingRight: 12 }}>
        <Icon name={icon} color={c.gray} />
        <TextInput
          accessibilityLabel={label} autoCapitalize="none" autoCorrect={false} placeholderTextColor={c.gray3} {...input}
          style={[{ flex: 1, minWidth: 0, height: 50, fontFamily: font[400], fontSize: 17, color: c.black, padding: 0 }, { outlineStyle: 'none' } as object]}
        />
        {right}
      </View>
    </View>
  );
}

function Guides({ provider }: { provider: Provider }) {
  const [page, setPage] = useState(0);
  const n = provider.guides.length;
  return (
    <View style={{ marginTop: 16 }}>
      <View style={{ paddingHorizontal: GUTTER }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Txt size={17} w={700} style={{ flexShrink: 1 }}>{provider.guideTitle}</Txt>
          <Txt size={12} color={c.gray}>{page + 1} / {n}</Txt>
        </View>
        <Txt size={13} color={c.gray}>{provider.guideSub}</Txt>
      </View>
      <ScrollView
        horizontal showsHorizontalScrollIndicator={false} snapToInterval={280} decelerationRate="fast" scrollEventThrottle={32}
        onScroll={(e) => {
          const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
          const max = contentSize.width - layoutMeasurement.width;
          setPage(contentOffset.x >= max - 4 ? n - 1 : Math.min(n - 1, Math.max(0, Math.round(contentOffset.x / 280))));
        }}
        style={{ marginTop: 12 }} contentContainerStyle={{ paddingHorizontal: GUTTER, gap: 12 }}
      >
        {provider.guides.map((g, i) => (
          <View key={g.title} style={{ width: 268, borderRadius: 20, backgroundColor: c.card, padding: 14, paddingBottom: 18 }}>
            <GuideCapture guide={g} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 }}>
              <NumberDot n={i + 1} />
              <Txt w={700}>{g.title}</Txt>
            </View>
            <Txt size={13} color={c.ink2} style={{ marginTop: 10 }}>{g.desc}</Txt>
          </View>
        ))}
      </ScrollView>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 14 }}>
        {provider.guides.map((g, i) => <View key={g.title} style={{ width: i === page ? 18 : 6, height: 6, borderRadius: 3, backgroundColor: i === page ? c.orange : c.dot }} />)}
      </View>
      <View style={{ paddingHorizontal: GUTTER, marginTop: 16, gap: 16 }}>
        <Btn compact kind="gray" label={provider.openLabel} onPress={() => { Linking.openURL(provider.openUrl).catch(() => {}); }} />
        <View style={{ borderRadius: 18, backgroundColor: c.orange8, padding: 16, gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Owl size={36} />
            <View style={{ flex: 1 }}>
              <Txt size={16} w={700}>솔직히 좀 귀찮으시죠?</Txt>
              <Txt size={13} color={c.ink2}>쓰고 있는 AI 에이전트가 대신 만들어줘요</Txt>
            </View>
          </View>
          <Btn
            compact kind="white" label="에이전트에게 맡기기"
            onPress={() => requestTask(mailTask(provider.badge === '다음' ? '다음 또는 카카오' : provider.badge, provider.passwordName, provider.agentSteps))}
          />
          <Txt size={12} color={c.gray}>{provider.agentNote}</Txt>
        </View>
      </View>
    </View>
  );
}

const Notice = ({ title, desc }: { title: string; desc: string }) => (
  <View style={{ marginHorizontal: GUTTER, marginTop: 16, borderRadius: 18, backgroundColor: c.card, padding: 16, gap: 4 }}>
    <Txt size={16} w={700}>{title}</Txt>
    <Txt size={13} color={c.ink2}>{desc}</Txt>
  </View>
);

/** 07-1 메일 연결. 주소를 적으면 메일 서비스에 맞는 안내로 바뀐다 */
export default function Connect() {
  const emailRef = useRef<TextInputInstance>(null);
  const [email, setEmail] = useState('');
  // 메일 비밀번호는 이 화면 밖으로 저장하지 않는다
  const [password, setPassword] = useState('');
  const [shown, setShown] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [detail, setDetail] = useState(false);
  const startScan = useApp((s) => s.startScan);

  const detected = detectProvider(email);
  const provider = detected && detected !== 'unknown' ? detected : null;
  const supported = provider && provider.guides.length > 0 ? provider : null;
  const blocked = detected === 'unknown' || provider?.id === 'outlook';
  const letters = password.replace(/[\s-]/g, '');
  const passwordOk = !!supported && letters.length === supported.passwordLength;
  const showLength = !!supported && letters.length > 0 && !passwordOk;

  const start = () => {
    // TODO: 백엔드로 주소와 앱 비밀번호를 보내고 실제 분석을 시작한다
    startScan();
    setPassword('');
    router.replace('/mail/scan');
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: c.white }}>
      <NavBar onBack={() => router.back()} step={1} />
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: 12, paddingBottom: 150 }}>
        <View style={{ paddingHorizontal: GUTTER }}>
          <LargeTitle>메일 연결</LargeTitle>
          <Txt color={c.gray} style={{ marginTop: 6, marginBottom: 28 }}>앱 비밀번호로 메일함을 읽어요</Txt>
          <Field
            ref={emailRef} label="메일 주소" icon="at" value={email} onChangeText={setEmail} placeholder="쓰고 있는 메일 주소" keyboardType="email-address" autoComplete="email"
            right={provider && (
              <View style={{ borderRadius: 8, backgroundColor: c.orange12, paddingHorizontal: 8, paddingVertical: 3 }}>
                <Txt size={12} w={700} color={c.orangeText}>{provider.badge}</Txt>
              </View>
            )}
          />
          {!detected && <Txt size={12} color={c.gray} style={{ marginTop: 8 }}>Gmail, 네이버, 다음, 카카오, iCloud 메일을 연결할 수 있어요</Txt>}
        </View>

        {provider?.id === 'outlook' && <Notice title="Outlook은 아직 연결할 수 없어요" desc="Microsoft가 비밀번호로 메일함을 여는 방식을 막아 두었어요. 다른 메일을 쓰고 있다면 그 메일로 찾아볼 수 있어요" />}
        {detected === 'unknown' && <Notice title="아직 연결할 수 없는 메일이에요" desc="Gmail, 네이버, 다음, 카카오, iCloud 메일로 다시 적어 주세요" />}

        {supported && (
          <>
            <Guides key={supported.id} provider={supported} />
            <View style={{ paddingHorizontal: GUTTER, marginTop: 24 }}>
              <Field
                label={supported.id === 'naver' ? '네이버 애플리케이션 비밀번호' : supported.passwordName} icon="key" value={password} onChangeText={setPassword}
                secureTextEntry={!shown} autoComplete="off" textContentType="oneTimeCode" placeholder="만든 비밀번호 붙여넣기"
                right={password !== '' && <TextBtn label={shown ? '가리기' : '보기'} w={700} size={14} onPress={() => setShown(!shown)} />}
              />
              <Txt size={12} color={showLength ? c.orangeText : c.gray} style={{ marginTop: 8 }}>
                {showLength
                  ? `${supported.passwordName}는 ${supported.passwordLength}자리예요. 지금 ${letters.length}자리를 적었어요`
                  : '평소 로그인 비밀번호가 아니에요. 분석하는 동안만 쓰고 저장하지 않아요'}
              </Txt>

              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 24 }}>
                <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: agreed }} onPress={() => setAgreed(!agreed)} hitSlop={10} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Icon name={agreed ? 'checkCircle' : 'circle'} color={agreed ? c.orange : c.gray4} />
                  <Txt>(필수) 메일 분석 동의</Txt>
                </Pressable>
                <TextBtn label={detail ? '접기' : '자세히'} color={c.gray} w={500} onPress={() => setDetail(!detail)} />
              </View>
              {detail && (
                <View style={{ marginTop: 10, borderRadius: 12, backgroundColor: c.card, paddingVertical: 12, paddingHorizontal: 14, gap: 6 }}>
                  <Txt size={13} color={c.ink2}><Txt size={13} w={700} color={c.ink2}>읽는 것</Txt>  보낸 곳, 제목, 날짜, 결제와 가입 메일 본문 일부</Txt>
                  <Txt size={13} color={c.ink2}><Txt size={13} w={700} color={c.ink2}>저장하지 않는 것</Txt>  메일 비밀번호, 메일 원문</Txt>
                </View>
              )}
            </View>
          </>
        )}
      </ScrollView>
      <Footer>
        {blocked ? (
          <Btn label="다른 메일로 연결하기" onPress={() => { setEmail(''); emailRef.current?.focus(); }} />
        ) : (
          <Btn label="구독 찾기 시작하기" disabled={!passwordOk || !agreed} onPress={start} />
        )}
      </Footer>
    </KeyboardAvoidingView>
  );
}
