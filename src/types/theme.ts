export type ChassisThemeId =
  | 'black'
  | 'navy'
  | 'crimson'
  | 'titanium'
  | 'emerald'
  | 'gold';

export interface ChassisThemeDef {
  id: ChassisThemeId;
  name: string;
  thaiName: string;
  desc: string;
  swatchTop: string;
  swatchBody: string;
  swatchRim: string;
  swatchAccent: string;
}

export const CHASSIS_THEMES: ChassisThemeDef[] = [
  {
    id: 'black',
    name: 'Stealth Matte Black',
    thaiName: 'ดำด้านคลาสสิก',
    desc: 'อะลูมิเนียมอโนไดซ์ดำด้าน สไตล์เวทีมืออาชีพ',
    swatchTop: '#2b2d34',
    swatchBody: '#16171a',
    swatchRim: '#5a5f6c',
    swatchAccent: '#22e58b',
  },
  {
    id: 'navy',
    name: 'Midnight Navy & Silver',
    thaiName: 'น้ำเงินเข้มตัดเงิน',
    desc: 'บลูเมทัลลิกเข้ม ขอบอะลูมิเนียมเงินเงา',
    swatchTop: '#223859',
    swatchBody: '#101b2e',
    swatchRim: '#8fb4e0',
    swatchAccent: '#38bdf8',
  },
  {
    id: 'crimson',
    name: 'Crimson Stage Red',
    thaiName: 'แดงเข้มสไตล์เวที',
    desc: 'บอดี้แดงอโนไดซ์สปอร์ต ดุดันสะดุดตา',
    swatchTop: '#5c1f28',
    swatchBody: '#2b0d12',
    swatchRim: '#d96978',
    swatchAccent: '#fb7185',
  },
  {
    id: 'titanium',
    name: 'Titanium Gunmetal',
    thaiName: 'เทาไทเทเนียมเมทัลลิก',
    desc: 'โลหะขัดละเอียดสีกันเมทัล หรูหราทันสมัย',
    swatchTop: '#4c525e',
    swatchBody: '#2a2e36',
    swatchRim: '#c5cbd6',
    swatchAccent: '#7dd3fc',
  },
  {
    id: 'emerald',
    name: 'Emerald Studio',
    thaiName: 'เขียวเข้มเมทัลลิก',
    desc: 'เขียวมรกตเข้มสตูดิโอ ผสมขอบเงินด้าน',
    swatchTop: '#1f493b',
    swatchBody: '#0d221c',
    swatchRim: '#68bfa0',
    swatchAccent: '#34d399',
  },
  {
    id: 'gold',
    name: 'Gold / Champagne Edition',
    thaiName: 'ทองแชมเปญตัดดำ',
    desc: 'รุ่นพิเศษสีทองแชมเปญขัดเงา ตัดขอบดำเข้ม',
    swatchTop: '#5c4b2c',
    swatchBody: '#2a2214',
    swatchRim: '#e7c47a',
    swatchAccent: '#fbbf24',
  },
];

export const DEFAULT_CHASSIS_THEME: ChassisThemeId = 'black';
