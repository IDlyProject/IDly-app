import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { useApp } from '@/data/app';
import { isServiceId, logoOf, serviceById } from '@/data/services';
import type { Sub } from '@/data/tasks';
import { c, font } from '@/theme';

import { Sheet } from './Sheet';
import { Btn, Logo, Segmented, TextBtn, Txt } from './ui';

function NumberField({ label, unit, value, onChange, placeholder, max }: {
  label: string; unit: string; value: string; onChange: (v: string) => void; placeholder: string; max: number;
}) {
  return (
    <View style={{ flex: 1, gap: 8 }}>
      <Txt size={13} w={500} color={c.gray}>{label}</Txt>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, height: 50, borderRadius: 12, backgroundColor: c.card, paddingHorizontal: 14 }}>
        <TextInput
          accessibilityLabel={label} value={value} onChangeText={(t) => onChange(t.replace(/\D/g, '').slice(0, max))}
          keyboardType="number-pad" placeholder={placeholder} placeholderTextColor={c.gray3}
          style={[{ flex: 1, minWidth: 0, fontFamily: font[400], fontSize: 16, color: c.black, padding: 0 }, { outlineStyle: 'none' } as object]}
        />
        <Txt size={16} color={c.gray}>{unit}</Txt>
      </View>
    </View>
  );
}

function Body({ sub, onClose, onCancelService }: { sub: Sub; onClose: () => void; onCancelService?: (s: Sub) => void }) {
  const { updateSub, removeSub } = useApp.getState();
  const service = isServiceId(sub.id) ? serviceById[sub.id] : null;
  const [plan, setPlan] = useState(sub.plan);
  const [price, setPrice] = useState(sub.price == null ? '' : String(sub.price));
  const [day, setDay] = useState(sub.day == null ? '' : String(sub.day));
  const dayNumber = Number(day);
  const dayOk = day === '' || (dayNumber >= 1 && dayNumber <= 31);

  const save = () => {
    updateSub(sub.id, { plan, price: price === '' ? null : Number(price), day: day === '' ? null : dayNumber });
    onClose();
  };

  return (
    <View style={{ gap: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingRight: 36 }}>
        <Logo source={logoOf(sub.id)} name={sub.name} size={48} />
        <Txt size={22} w={700} style={{ flex: 1 }}>{sub.name}</Txt>
      </View>
      {service && service.plans.length > 1 && (
        <Segmented
          value={plan ?? ''}
          options={service.plans.map((p) => ({ key: p.name, label: p.name, sub: `${p.price.toLocaleString('ko-KR')}원` }))}
          onChange={(name) => {
            setPlan(name);
            setPrice(String(service.plans.find((p) => p.name === name)!.price));
          }}
        />
      )}
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <NumberField label="매달 내는 금액" unit="원" value={price} onChange={setPrice} placeholder="금액" max={7} />
        <NumberField label="결제일" unit="일" value={day} onChange={setDay} placeholder="모름" max={2} />
      </View>
      {!dayOk && <Txt size={13} color={c.orangeText} style={{ marginTop: -10 }}>결제일은 1일부터 31일 사이로 적어 주세요</Txt>}
      <View style={{ gap: 8 }}>
        <Btn label="저장하기" onPress={save} disabled={!dayOk} />
        {onCancelService && <Btn label="해지 맡기기" kind="gray" onPress={() => onCancelService(sub)} />}
      </View>
      <View style={{ alignItems: 'center' }}>
        <TextBtn label="목록에서 지우기" color={c.gray} onPress={() => { removeSub(sub.id); onClose(); }} />
      </View>
    </View>
  );
}

/** 구독의 요금제, 금액, 결제일을 고치는 시트 */
export function SubSheet({ id, onClose, onCancelService }: { id: string | null; onClose: () => void; onCancelService?: (s: Sub) => void }) {
  const sub = useApp((s) => s.subs.find((x) => x.id === id));
  return (
    <Sheet open={!!sub} onClose={onClose}>
      {sub && <Body key={sub.id} sub={sub} onClose={onClose} onCancelService={onCancelService} />}
    </Sheet>
  );
}
